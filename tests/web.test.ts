import fs from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { link, phone } from '../src/scripts/contact';
import { source } from '../src/scripts/origin';
import { llms, llmsFull, pageLd, pages, render, toMarkdown } from '../src/paginas';
import worker from '../worker/index';

describe('origen de la visita', () => {
  const at = (u: string) => source(u, 'ibraguimovstudio.com');
  it.each([['', 'directo'], ['https://www.google.es/', 'google'], ['https://www.bing.com/search', 'bing'], ['https://chatgpt.com/', 'chatgpt'], ['https://www.perplexity.ai/search', 'perplexity'], ['https://gemini.google.com/app', 'gemini'],
    ['https://claude.ai/chat/1', 'claude'], ['https://ibraguimovstudio.com/precios', 'interno'], ['https://l.instagram.com/', 'redes'], ['https://dnigym.com/', 'proyectos'], ['https://google.com.sitio-falso.net/', 'otra-web'], ['https://ejemplo.es/', 'otra-web']])('%s → %s', (u, v) => expect(at(u)).toBe(v));
});

describe('creador de enlaces de WhatsApp', () => {
  it('entiende los formatos habituales', () => {
    for (const n of ['612 345 678', '+34 612 345 678', '0034612345678', '612-345-678']) expect(phone(n)).toBe('34612345678');
    expect(phone('+33 6 12 34 56 78')).toBe('33612345678');
  });
  it('rechaza lo que no es un número', () => { for (const n of ['', '123', '512345678', 'hola', '+0123456789012']) expect(phone(n)).toBeNull(); });
  it('escribe el mensaje sin romperlo', () => {
    expect(new URL(link('34612345678', 'Mesa & cena ¿a las 9?')).searchParams.get('text')).toBe('Mesa & cena ¿a las 9?');
    expect(link('34612345678', '  ')).toBe('https://wa.me/34612345678');
  });
});

describe('páginas', () => {
  const all = pages(), open = all.filter((p) => !p.hidden);
  it('cada una tiene dirección, título y descripción propios y con buen tamaño', () => {
    for (const k of ['path', 'title', 'desc', 'h1'] as const) expect(new Set(open.map((p) => p[k])).size, k).toBe(open.length);
    for (const p of all) {
      expect(p.path).toMatch(/^(\/[a-z0-9]+(-[a-z0-9]+)*)+$/);
      expect(p.title.length, p.path).toBeLessThanOrEqual(60);
      expect(p.desc.length, p.path).toBeGreaterThanOrEqual(70);
      expect(p.desc.length, p.path).toBeLessThanOrEqual(155);
    }
  });
  it('el NIF y la calle solo salen en los textos legales', () => {
    const priv = new RegExp(Object.values(JSON.parse(fs.readFileSync('datos-legales.json', 'utf8'))).map((v) => String(v).split(',')[0]!.replace(/[^\p{L}\d ]/gu, '.')).join('|'));
    for (const p of all) {
      expect(priv.test(JSON.stringify(pageLd(p))), p.path).toBe(false);
      if (p.kind !== 'legal') { expect(priv.test(render(p)), p.path).toBe(false); expect(priv.test(toMarkdown(p)), p.path).toBe(false); }
    }
    expect(priv.test(llms() + llmsFull())).toBe(false);
    expect(open.filter((p) => p.kind === 'legal' && priv.test(render(p))).length).toBeGreaterThanOrEqual(2);
  });
  it('no hay reseñas inventadas, proyectos excluidos ni textos sin terminar', () => {
    const src = all.map((p) => render(p) + JSON.stringify(pageLd(p))).join('') + fs.readFileSync('index.html', 'utf8');
    expect(src.match(/AggregateRating|"Review"|resto\s?panel|lorem|@gmail/i)).toBeNull();
  });
});

describe('contador de visitas', () => {
  const env = (ok = true) => {
    const run = vi.fn(async () => ({})), bind = vi.fn((..._v: unknown[]) => ({ run }));
    return { bind, run, ASSETS: { fetch: vi.fn(async (r: Request) => new Response(null, { status: new URL(r.url).pathname === '/precios' ? 200 : 404 })) }, DB: { prepare: () => ({ bind }) }, LIMITE: { limit: async () => ({ success: ok }) } };
  };
  const hit = (body: unknown, h: Record<string, string> = {}) => new Request('https://ibraguimovstudio.com/e', { method: 'POST', headers: { Origin: 'https://ibraguimovstudio.com', 'User-Agent': 'Mozilla/5.0', 'CF-Connecting-IP': '203.0.113.9', ...h }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  const good = { tipo: 'ver', pagina: '/precios', origen: 'google' };
  it('suma una visita válida sin guardar la IP', async () => {
    const e = env();
    expect((await worker.fetch(hit(good), e)).status).toBe(204);
    expect(e.run).toHaveBeenCalledOnce();
    expect(e.bind.mock.calls[0]!.slice(1)).toEqual(['/precios', 'ver', 'google']);
    expect(JSON.stringify(e.bind.mock.calls)).not.toContain('203.0.113.9');
  });
  it.each<[string, Request, number, boolean?]>([
    ['otra web', hit(good, { Origin: 'https://ejemplo.es' }), 403], ['sin origen', hit(good, { Origin: '' }), 403], ['un robot', hit(good, { 'User-Agent': 'Googlebot/2.1' }), 204],
    ['una página que no existe', hit({ ...good, pagina: '/inventada' }), 400], ['una dirección rara', hit({ ...good, pagina: '//otra.com' }), 400], ['un tipo desconocido', hit({ ...good, tipo: 'x' }), 400],
    ['algo que no es JSON', hit('{{'), 400], ['un envío enorme', hit('x'.repeat(400)), 413], ['demasiadas seguidas', hit(good), 429, false],
  ])('no suma: %s', async (_, req, status, ok) => {
    const e = env(ok ?? true);
    expect((await worker.fetch(req, e)).status).toBe(status);
    expect(e.run).not.toHaveBeenCalled();
  });
  it('si la base de datos falla, la web sigue igual', async () => {
    const e = env(), log = vi.spyOn(console, 'error').mockImplementation(() => {});
    e.run.mockRejectedValueOnce(new Error('caída'));
    expect((await worker.fetch(hit(good), e)).status).toBe(204);
    log.mockRestore();
  });
});
