import fs from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { CONTACT, link, phone } from '../src/scripts/contact';
import { credit, depthStep, source, timeStep } from '../src/scripts/origin';
import { find, footer, must, pages, render, versions } from '../src/paginas';
import { LANGS, using } from '../src/idiomas';
import { feed, homeLd, llms, llmsFull, pageLd, sitemap, toMarkdown } from '../src/esquema';
import worker from '../worker/index';
import { browser, counts, device, robot, system } from '../worker/visita';
import { render as list, type Row } from '../worker/resenas';
import { blocksAll, entries, hiddenPage } from '../worker/revision';

describe('origen de la visita', () => {
  const at = (u: string) => source(u, 'ibraguimovstudio.com');
  it.each([['', 'directo'], ['https://www.google.es/', 'google'], ['https://www.bing.com/search', 'bing'], ['https://chatgpt.com/', 'chatgpt'], ['https://www.perplexity.ai/search', 'perplexity'], ['https://gemini.google.com/app', 'gemini'],
    ['https://claude.ai/chat/1', 'claude'], ['https://ibraguimovstudio.com/precios', 'interno'], ['https://l.instagram.com/', 'redes'], ['https://dnigym.com/', 'proyectos'], ['https://google.com.sitio-falso.net/', 'otra-web'], ['https://ejemplo.es/', 'otra-web']])('%s → %s', (u, v) => expect(at(u)).toBe(v));
  it('reconoce los enlaces señalados', () => {
    expect(source('', 'ibraguimovstudio.com', '?utm_source=chatgpt.com')).toBe('chatgpt');
    expect(source('https://www.google.es/', 'ibraguimovstudio.com', '?utm_source=ficha-google')).toBe('ficha-google');
    expect(source('', 'ibraguimovstudio.com', '?utm_source=inventado')).toBe('directo');
    expect(source('', 'ibraguimovstudio.com', '?utm_source=instagram')).toBe('redes');
  });
  it('cuenta aparte los anuncios de pago, también cuando contactan desde la página siguiente', () => {
    const me = 'ibraguimovstudio.com';
    expect(source('https://l.instagram.com/', me, '?utm_source=anuncio-meta')).toBe('anuncio');
    expect(source('', me, '?utm_source=ANUNCIO')).toBe('anuncio');
    expect(source('https://l.instagram.com/', me, '?utm_source=mianuncio')).toBe('redes');
    expect(credit('interno', `https://${me}/?utm_source=anuncio-meta`)).toBe('anuncio');
    expect(credit('interno', `https://${me}/precios`)).toBe('interno');
    expect(credit('google', `https://${me}/?utm_source=anuncio-meta`)).toBe('google');
    expect(credit('interno', '')).toBe('interno');
  });
  it('agrupa el tiempo y la lectura en tramos', () => {
    expect([3, 12, 45, 100, 900].map(timeStep)).toEqual(['0-10', '10-30', '30-60', '60-180', '180+']);
    expect([0.1, 0.3, 0.6, 0.8, 1].map(depthStep)).toEqual(['0', '25', '50', '75', '100']);
  });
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
    for (const k of ['path', 'title', 'desc', 'h1'] as const) expect(new Set(open.map((p) => (k === 'path' ? p.path : `${p.lang} ${p[k]}`))).size, k).toBe(open.length);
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

describe('idiomas y datos para buscadores', () => {
  const open = pages().filter((p) => !p.hidden);
  it('cada traducción apunta a una página española que existe, y viceversa', () => {
    for (const p of open.filter((q) => q.lang !== 'es')) { expect(must(p.es).lang, p.path).toBe('es'); expect(versions(p)[p.lang], p.path).toBe(p.path); expect(versions(must(p.es))[p.lang], p.path).toBe(p.path); }
  });
  it('los datos estructurados son JSON válido, con fecha y hora completas', () => {
    for (const p of open) {
      const ld = using(p.lang, () => pageLd(p)), json = JSON.parse(ld.replace(/<[^>]+>/g, ''));
      expect(json['@graph'].length, p.path).toBeGreaterThan(1);
      for (const m of ld.matchAll(/"date(?:Modified|Published)":"([^"]+)"/g)) expect(m[1], p.path).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(Z|[+-]\d\d:\d\d)$/);
    }
    for (const l of LANGS) expect(() => JSON.parse(using(l, () => homeLd('t', 'd')).replace(/<[^>]+>/g, ''))).not.toThrow();
  });
  it('la ficha de Google y las redes salen en los datos del estudio y al pie, sin estrellas propias', () => {
    for (const l of LANGS) {
      const ld = using(l, () => homeLd('t', 'd')), studio = JSON.parse(ld.replace(/<[^>]+>/g, ''))['@graph'].find((x: { '@id': string }) => x['@id'].endsWith('/#studio'));
      expect(studio.hasMap).toBe(CONTACT.maps);
      expect(studio.sameAs).toEqual([CONTACT.instagram, CONTACT.facebook, CONTACT.maps]);
      expect(studio.aggregateRating ?? studio.review).toBeUndefined();
    }
    for (const u of [CONTACT.instagram, CONTACT.facebook, CONTACT.maps]) expect(footer()).toContain(`href="${u}"`);
    expect(render(must('/opiniones'))).toContain(CONTACT.resena);
  });
  it('el mapa del sitio y el canal de novedades llevan solo direcciones reales', () => {
    const map = sitemap(), urls = [...map.matchAll(/<loc>https:\/\/ibraguimovstudio\.com([^<]*)<\/loc>/g)].map((m) => m[1]!).filter((u) => !/\.(mp4|jpg|webp)$/.test(u));
    expect(urls.length).toBe(open.length + LANGS.length);
    for (const u of urls) expect(u === '/' || LANGS.some((l) => u === `/${l}`) || !!find(u), u).toBe(true);
    for (const m of feed().matchAll(/<guid[^>]*>https:\/\/ibraguimovstudio\.com([^<]*)</g)) expect(find(m[1]!), m[1]).toBeTruthy();
  });
  it('los precios del estudio coinciden con el archivo de datos', () => {
    const rows = fs.readFileSync('public/datos/precios-web-espana-2026.csv', 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(',')), text = must('/blog/precios-diseno-web-espana-2026').body;
    expect(rows.length).toBe(31);
    expect(new Set(rows.map((r) => r[1])).size).toBe(16);
    for (const r of rows) expect(text, r.join()).toContain(`${(+r[2]!).toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions)} €`);
  });
});

const HOME = 'https://ibraguimovstudio.com', KEY = 'clave-de-prueba-con-mas-de-treinta-y-dos-caracteres';
const ctx = { waitUntil: (p: Promise<unknown>) => void p };
function env(ok = true) {
  const saved: unknown[][] = [], stmt = (q: string) => ({ q, v: [] as unknown[], bind(...v: unknown[]) { this.v = v; return this; }, async run() { saved.push([this.q, ...this.v]); return {}; }, async first<T>() { return null as T | null; }, async all<T>() { return { results: [] as T[] }; } });
  const batch = vi.fn(async (list: ReturnType<typeof stmt>[]) => { for (const s of list) saved.push([s.q, ...s.v]); return list.map(() => ({ results: [] as Record<string, unknown>[] })); });
  const page = async (r: Request) => { const p = new URL(r.url).pathname; return p.endsWith('.mp4') ? new Response('0123456789', { headers: { 'Content-Type': 'video/mp4' } }) : new Response(p === '/precios' ? '<html>' : null, { status: p === '/precios' ? 200 : 404, headers: { 'Content-Type': 'text/html' } }); };
  return { saved, batch, PANEL_CLAVE: KEY, ASSETS: { fetch: vi.fn(page) }, DB: { prepare: stmt, batch }, LIMITE: { limit: async () => ({ success: ok }) }, LIMITE_OPINION: { limit: async () => ({ success: ok }) }, AVISO_A: 'yo@ejemplo.es', CORREO: { send: vi.fn(async () => ({})) } };
}

describe('contador de visitas', () => {
  const hit = (body: unknown, h: Record<string, string> = {}) => new Request(`${HOME}/e`, { method: 'POST', headers: { Origin: HOME, 'User-Agent': 'Mozilla/5.0 (iPhone) Mobile Safari', 'CF-Connecting-IP': '203.0.113.9', ...h }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  const good = { tipo: 'ver', pagina: '/precios', origen: 'google' };
  it('suma una visita válida sin guardar la IP ni el navegador completo', async () => {
    const e = env();
    expect((await worker.fetch(hit(good), e, ctx)).status).toBe(204);
    expect(e.saved[0]!.slice(2)).toEqual(['/precios', 'ver', 'google']);
    expect(e.saved.slice(1).map((s) => s[2])).toEqual(['pais', 'aparato', 'navegador', 'sistema', 'hora']);
    expect(JSON.stringify(e.saved)).not.toMatch(/203\.0\.113\.9|Mozilla/);
  });
  it('al salir solo suma tiempo y lectura, y pasar de página no cuenta otra visita', async () => {
    const e = env();
    await worker.fetch(hit({ ...good, tipo: 'salida', tiempo: '30-60', lectura: '75' }), e, ctx);
    expect(e.saved.map((s) => s.slice(2))).toEqual([['tiempo', '30-60', '/precios'], ['lectura', '75', '/precios']]);
    expect(counts({ tipo: 'ver', pagina: '/', origen: 'interno' }, '', { country: 'ES' })).toEqual([]);
    expect(counts({ tipo: 'ver', pagina: '/', origen: 'google' }, '', { country: 'ES', region: 'Madrid' }).slice(0, 2)).toEqual([['pais', 'ES', ''], ['region', 'ES·Madrid', '']]);
  });
  it.each<[string, Request, number, boolean?]>([
    ['otra web', hit(good, { Origin: 'https://ejemplo.es' }), 403], ['sin origen', hit(good, { Origin: '' }), 403], ['un robot', hit(good, { 'User-Agent': 'Googlebot/2.1' }), 204],
    ['una página que no existe', hit({ ...good, pagina: '/inventada' }), 400], ['una dirección rara', hit({ ...good, pagina: '//otra.com' }), 400], ['un tipo desconocido', hit({ ...good, tipo: 'x' }), 400], ['un tiempo inventado', hit({ ...good, tipo: 'salida', tiempo: '99' }), 400],
    ['algo que no es JSON', hit('{{'), 400], ['un envío enorme', hit('x'.repeat(400)), 413], ['demasiadas seguidas', hit(good), 429, false],
  ])('no suma: %s', async (_, req, status, ok) => {
    const e = env(ok ?? true);
    expect((await worker.fetch(req, e, ctx)).status).toBe(status);
    expect(e.saved).toEqual([]);
  });
  it('si la base de datos falla, la web sigue igual', async () => {
    const e = env(), log = vi.spyOn(console, 'error').mockImplementation(() => {});
    e.batch.mockRejectedValueOnce(new Error('caída'));
    expect((await worker.fetch(hit(good), e, ctx)).status).toBe(204);
    log.mockRestore();
  });
  it('reconoce aparatos, navegadores y robots', () => {
    const pixel = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Chrome/146.0 Mobile Safari/537.36', ipad = 'Mozilla/5.0 (iPad; CPU OS 26_0) AppleWebKit/605 Version/26.0 Mobile Safari/604', pc = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/146.0 Safari/537.36 Edg/146.0';
    expect([pixel, ipad, pc].map(device)).toEqual(['movil', 'tableta', 'ordenador']);
    expect([pixel, ipad, pc].map(browser)).toEqual(['Chrome', 'Safari', 'Edge']);
    expect([pixel, ipad, pc].map(system)).toEqual(['Android', 'iOS', 'Windows']);
    expect(['Mozilla/5.0; compatible; OAI-SearchBot/1.4', 'compatible; bingbot/2.0', 'ClaudeBot/1.0', pc].map(robot)).toEqual(['OAI-SearchBot', 'Bingbot', 'ClaudeBot', undefined]);
  });
  it('apunta qué robot lee cada página, pero no a las personas', async () => {
    const e = env(), get = (ua: string, p = '/precios') => worker.fetch(new Request(HOME + p, { headers: { 'User-Agent': ua } }), e, ctx);
    expect((await get('GPTBot/1.3')).status).toBe(200);
    await get('Mozilla/5.0 Chrome/146'); await get('GPTBot/1.3', '/no-existe');
    await new Promise((r) => setTimeout(r));
    expect(e.saved.map((s) => s.slice(2))).toEqual([['robot', 'GPTBot', '/precios']]);
  });
  it('entrega los vídeos por trozos', async () => {
    const get = (range?: string) => worker.fetch(new Request(`${HOME}/video/a.mp4`, range ? { headers: { Range: range } } : {}), env(), ctx);
    const a = await get('bytes=2-4');
    expect([a.status, a.headers.get('Content-Range'), await a.text()]).toEqual([206, 'bytes 2-4/10', '234']);
    expect(await (await get('bytes=-3')).text()).toBe('789');
    expect(await (await get('bytes=7-')).text()).toBe('789');
    expect((await get('bytes=20-')).status).toBe(416);
    expect([(await get()).status, (await get()).headers.get('Accept-Ranges')]).toEqual([200, 'bytes']);
  });
});

describe('panel privado', () => {
  it('la clave corta pide un código al correo en un aparato nuevo, y al octavo fallo del día se cierra para todos menos para la larga', async () => {
    const CORTA = 'corta-1', ask = (path: string, body: string, e: object, cookie = '') => worker.fetch(new Request(`${HOME}${path}`, { method: 'POST', headers: { Origin: HOME, ...(cookie ? { Cookie: cookie } : {}) }, body }), e as ReturnType<typeof env>, ctx);
    let n = 0;
    const codes = new Map<string, { huella: string; fallos: number }>();
    const base = env(), DB = { ...base.DB, prepare: (q: string) => {
      let v: unknown[] = [];
      return {
        bind(...x: unknown[]) { v = x; return this; },
        async first() {
          if (q.includes('intentos')) return { n: ++n };
          if (q.includes('UPDATE codigos')) { const c = codes.get(String(v[0])); if (!c || c.fallos >= 5) return null; c.fallos++; return { huella: c.huella }; }
          return null;
        },
        async run() { if (q.includes('n - 1')) n--; if (q.startsWith('INSERT INTO codigos')) codes.set(String(v[0]), { huella: String(v[1]), fallos: 0 }); if (q.startsWith('DELETE FROM codigos')) codes.delete(String(v[0])); return {}; },
        async all() { return { results: [] }; },
      };
    } }, e = { ...base, DB, PANEL_CORTA: CORTA };
    const mails = () => (base.CORREO.send.mock.calls as unknown as [{ subject: string }][]).map(([m]) => m.subject);
    // Aparato nuevo: la clave corta sola no entra, llega un código
    const first = await ask('/panel/entrar', CORTA, e);
    expect([first.status, n, first.headers.get('Set-Cookie')]).toEqual([202, 0, null]);
    const { codigo: id } = await first.json() as { codigo: string }, code = /(\d{6})/.exec(mails().at(-1)!)![1]!;
    expect((await ask('/panel/codigo', JSON.stringify({ id, codigo: code === '000000' ? '111111' : '000000' }), e)).status).toBe(401);
    const ok = await ask('/panel/codigo', JSON.stringify({ id, codigo: code }), e);
    expect(ok.status).toBe(200);
    const set = ok.headers.getSetCookie();
    expect(set.map((c) => c.split('=')[0])).toEqual(['__Host-panel', '__Host-aparato']);
    expect(set.join()).not.toContain(CORTA);
    expect((await read(set[0]!.split(';')[0]!)).status).toBe(200);
    // El código ya no vale otra vez
    expect((await ask('/panel/codigo', JSON.stringify({ id, codigo: code }), e)).status).toBe(410);
    // En ese aparato ya entra solo con la clave corta
    expect((await ask('/panel/entrar', CORTA, e, set[1]!.split(';')[0]!)).status).toBe(200);
    const seen: number[] = [];
    for (let i = 0; i < 10; i++) seen.push((await ask('/panel/entrar', `mala-${i}`, e)).status);
    expect(seen).toEqual([...Array<number>(8).fill(401), 423, 423]);
    expect(mails()).toEqual([expect.stringContaining('Tu código'), expect.stringContaining('8 veces')]);
    expect((await ask('/panel/entrar', CORTA, e)).status).toBe(423);
    expect((await ask('/panel/entrar', KEY, e)).status).toBe(200);
    expect((await ask('/panel/entrar', '', { ...e, PANEL_CORTA: '' })).status).toBe(401);
  });
  const enter = (key: string, e = env(), origin = HOME) => worker.fetch(new Request(`${HOME}/panel/entrar`, { method: 'POST', headers: { Origin: origin }, body: key }), e, ctx);
  const read = (cookie = '', e = env()) => worker.fetch(new Request(`${HOME}/panel/datos?dias=30`, { headers: cookie ? { Cookie: cookie } : {} }), e, ctx);
  it('no enseña nada sin la clave', async () => {
    const e = env();
    expect((await read('', e)).status).toBe(401);
    expect((await read(`__Host-panel=${Date.now() + 1e9}.inventada`, e)).status).toBe(401);
    expect(e.batch).not.toHaveBeenCalled();
    expect((await enter('otra-clave')).status).toBe(401);
    expect((await enter(KEY, env(), 'https://ejemplo.es')).status).toBe(403);
    expect((await enter(KEY, env(false))).status).toBe(429);
    expect((await enter('', { ...env(), PANEL_CLAVE: '' })).status).toBe(401);
  });
  it('con la clave entra, la sesión caduca y las visitas propias no cuentan', async () => {
    const r = await enter(KEY), set = r.headers.get('Set-Cookie')!, cookie = set.split(';')[0]!;
    expect(set).toMatch(/HttpOnly; Secure; SameSite=Strict/);
    expect(set).not.toContain(KEY);
    const d = await read(cookie);
    expect([d.status, d.headers.get('Cache-Control'), (await d.json() as { dias: number }).dias]).toEqual([200, 'no-store', 30]);
    expect((await read(cookie.replace(/=\d+/, `=${Date.now() - 1000}`))).status).toBe(401);
    expect((await read(cookie.replace(/=\d/, '=9'))).status).toBe(401);
    const e = env();
    await worker.fetch(new Request(`${HOME}/e`, { method: 'POST', headers: { Origin: HOME, 'User-Agent': 'Mozilla/5.0', Cookie: cookie }, body: JSON.stringify({ tipo: 'ver', pagina: '/precios', origen: 'directo' }) }), e, ctx);
    expect(e.saved).toEqual([]);
  });
});

describe('opiniones de clientes', () => {
  const good = { nota: 5, nombre: ' Ana  Pérez ', negocio: 'Panadería Sol', correo: 'Ana@Ejemplo.ES', texto: 'La web quedó lista a tiempo y se ve muy bien.', idioma: 'es', acepto: true, web: '' };
  const send = (body: unknown, e = env(), h: Record<string, string> = {}) => worker.fetch(new Request(`${HOME}/opiniones/enviar`, { method: 'POST', headers: { Origin: HOME, 'CF-Connecting-IP': '203.0.113.9', ...h }, body: typeof body === 'string' ? body : JSON.stringify(body) }), e, ctx);
  const stored = (e: ReturnType<typeof env>) => e.saved.filter((s) => String(s[0]).startsWith('INSERT'));
  it('se guarda limpia y pendiente, sin la IP, y avisa sin enseñar el correo ni el texto', async () => {
    const e = env(), batch = e.DB.prepare;
    e.DB.prepare = (q) => { const s = batch(q), run = s.run; s.run = async function () { await run.call(this); return { meta: { changes: 1 } }; }; return s; };
    expect((await send(good, e)).status).toBe(200);
    const row = stored(e)[0]!;
    expect(row.slice(3)).toEqual(['es', 5, 'Ana Pérez', 'Panadería Sol', 'ana@ejemplo.es', good.texto]);
    expect(String(row[0])).not.toMatch(/estado/);
    expect(JSON.stringify(e.saved)).not.toContain('203.0.113.9');
    const mail = JSON.stringify(e.CORREO.send.mock.calls);
    expect(mail).toContain('Ana Pérez');
    expect(mail).not.toMatch(/ana@ejemplo|a tiempo/);
  });
  it.each<[string, unknown, number, boolean?, Record<string, string>?]>([
    ['sin permiso', { ...good, acepto: false }, 400], ['nota inventada', { ...good, nota: 6 }, 400], ['nota a medias', { ...good, nota: 4.5 }, 400], ['texto corto', { ...good, texto: 'Bien' }, 400], ['correo roto', { ...good, correo: 'ana' }, 400],
    ['nombre vacío', { ...good, nombre: '  ' }, 400], ['idioma raro', { ...good, idioma: 'xx' }, 400], ['no es JSON', '{{', 400], ['enorme', 'x'.repeat(9000), 413], ['desde otra web', good, 403, true, { Origin: 'https://ejemplo.es' }], ['demasiadas seguidas', good, 429, false], ['un robot que rellena la trampa', { ...good, web: 'https://spam.com' }, 200],
  ])('no se guarda: %s', async (_, body, status, ok, h) => {
    const e = env(ok ?? true);
    expect((await send(body, e, h)).status).toBe(status);
    expect(stored(e)).toEqual([]);
    expect(e.CORREO.send).not.toHaveBeenCalled();
  });
  const row = (r: Partial<Row>): Row => ({ id: '1', creada: '2026-12-20T10:00:00.000Z', estado: 'publicada', idioma: 'es', nota: 5, nombre: 'Ana', negocio: '', texto: 'Muy bien todo.', decidida: null, respuesta: null, ...r });
  it('enseña la media real, las cuentas completas y nada que se pueda ejecutar', () => {
    const html = list([row({ texto: '<img src=x onerror=alert(1)> "hola"', nombre: '<b>Ana</b>', negocio: 'Pan & Sol', respuesta: 'Gracias <script>' }), row({ nota: 2, idioma: 'en', texto: 'Too slow.\n\nGood design.' })], [{ estado: 'publicada', n: 2 }, { estado: 'pendiente', n: 1 }, { estado: 'rechazada', n: 1 }], 'es');
    expect(html).not.toMatch(/<(img|script)|<b>Ana<\/b><\/b>/);
    expect(html).toContain('3,5 de 5');
    expect(html).toContain('Recibidas: 4. Publicadas: 2. En comprobación: 1. No publicadas: 1.');
    expect(html).toContain('<blockquote lang="en"><p>Too slow.</p><p>Good design.</p></blockquote>');
    expect(html).toContain('Respuesta de Dody');
    expect(html).not.toContain('@');
  });
  it('sin opiniones no inventa nada', () => { for (const l of LANGS) expect(list([], [{ estado: 'pendiente', n: 3 }], l)).toBe(''); });
  it('la lista pública nunca pide el correo a la base de datos', async () => {
    const e = env();
    expect(await (await worker.fetch(new Request(`${HOME}/opiniones/lista?l=en`), e, ctx)).text()).toBe('');
    expect(e.saved.map((s) => s[0]).join()).not.toMatch(/correo|\*\s+FROM resenas(?! WHERE COALESCE)/);
  });
  it('solo Dody decide, y no existe forma de cambiar el texto de un cliente', async () => {
    const id = '0b7c2f6e-6a4e-4c53-9c58-5a1f0b1f7d11', act = (body: unknown, cookie = '', origin = HOME, e = env()) => worker.fetch(new Request(`${HOME}/panel/opiniones`, { method: 'POST', headers: { Origin: origin, ...(cookie ? { Cookie: cookie } : {}) }, body: JSON.stringify(body) }), e, ctx);
    const say = { accion: 'publicar', id, prueba: 'factura' };
    expect((await act(say)).status).toBe(401);
    const door = await worker.fetch(new Request(`${HOME}/panel/entrar`, { method: 'POST', headers: { Origin: HOME }, body: KEY }), env(), ctx), cookie = door.headers.get('Set-Cookie')!.split(';')[0]!;
    expect((await act(say, cookie, 'https://ejemplo.es')).status).toBe(403);
    for (const bad of [{ accion: 'publicar', id }, { accion: 'editar', id, texto: 'otro' }, { accion: 'rechazar', id, motivo: 'no me gusta' }, { accion: 'publicar', id: '1', prueba: 'factura' }]) expect((await act(bad, cookie)).status).toBe(400);
    const e = env();
    await act(say, cookie, HOME, e);
    await act({ accion: 'responder', id, respuesta: 'Gracias' }, cookie, HOME, e);
    for (const s of e.saved) expect(String(s[0])).not.toMatch(/SET[^]*\b(texto|nota) = (?!'')/);
    await act({ accion: 'rechazar', id, motivo: 'pedido' }, cookie, HOME, e);
    expect(String(e.saved.at(-1)![0])).toMatch(/correo = ''[^]*texto = ''/);
  });
});

describe('revisión diaria', () => {
  it('distingue una web abierta de una cerrada a los buscadores', () => {
    expect(blocksAll('User-agent: *\nAllow: /\nDisallow: /panel')).toBe(false);
    expect(blocksAll('User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /')).toBe(false);
    expect(blocksAll('User-agent: Bingbot\nUser-agent: *\nDisallow: /')).toBe(true);
    expect([hiddenPage('<meta name="robots" content="noindex">', null), hiddenPage('<html>', 'noindex'), hiddenPage('<p>noindex</p>', null)]).toEqual([true, true, false]);
  });
  it('avisa una sola vez cuando algo falla, y otra cuando se arregla', async () => {
    const xml = '<urlset><url><loc>https://ibraguimovstudio.com/</loc><lastmod>2026-12-15T10:00:00+01:00</lastmod></url><url><loc>https://ibraguimovstudio.com/rota</loc></url></urlset>';
    expect(entries(xml)).toHaveLength(2);
    const run = async (broken: boolean, before: Record<string, unknown> | null) => {
      const e = env();
      e.ASSETS.fetch = vi.fn(async (r: Request) => { const p = new URL(r.url).pathname; return p === '/sitemap.xml' ? new Response(xml) : p === '/robots.txt' ? new Response('User-agent: *\nAllow: /\nSitemap: x') : new Response(r.method === 'HEAD' ? null : '<html>', { status: p === '/rota' && broken ? 404 : 200 }); });
      e.batch.mockImplementation(async (list) => list.map(() => ({ results: before ? [before] : [] })));
      const net = vi.spyOn(globalThis, 'fetch').mockImplementation(async (u) => new Response(String(u).endsWith('robots.txt') ? 'User-agent: *\nAllow: /' : '<html>'));
      await worker.scheduled({}, e);
      const told = net.mock.calls.filter(([u]) => String(u).includes('indexnow')).length;
      net.mockRestore();
      return { subjects: (e.CORREO.send.mock.calls as unknown as [{ subject: string }][]).map(([m]) => m.subject), told };
    };
    const ok = { dia: '2026-12-14', ok: 1, avisado: '' }, bad = { ...ok, ok: 0, avisado: '2026-12-16T00:00:00Z' };
    expect((await run(true, ok)).subjects).toEqual(['Algo no va bien en una de tus webs']);
    expect(await run(true, bad)).toEqual({ subjects: [], told: 0 });
    expect((await run(false, bad)).subjects).toEqual(['Arreglado: tus webs vuelven a estar bien']);
    expect(await run(false, ok)).toEqual({ subjects: [], told: 1 });
  });
});
