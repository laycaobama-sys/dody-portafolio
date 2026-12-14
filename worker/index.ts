/** Recuento propio y anónimo: suma uno a un contador diario. No guarda IP, navegador ni identificadores. */
import { z } from 'zod';

interface Env {
  ASSETS: { fetch(r: Request): Promise<Response> };
  DB: { prepare(q: string): { bind(...v: unknown[]): { run(): Promise<unknown> } } };
  LIMITE: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

export const Visit = z.object({
  tipo: z.enum(['ver', 'whatsapp', 'telefono', 'correo', 'formulario', 'contacto', 'agenda', 'herramienta', 'carga-rapida', 'carga-media', 'carga-lenta']),
  pagina: z.string().max(80).regex(/^\/[a-z0-9/-]*$/),
  origen: z.enum(['directo', 'interno', 'google', 'bing', 'duckduckgo', 'chatgpt', 'perplexity', 'claude', 'gemini', 'copilot', 'redes', 'proyectos', 'otra-web']),
});
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor/i;
const none = (status = 204) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname !== '/e') return env.ASSETS.fetch(req);
    if (req.method !== 'POST') return none(405);
    if (req.headers.get('Origin') !== url.origin) return none(403);
    if (BOT.test(req.headers.get('User-Agent') ?? 'bot')) return none();
    // La IP solo se usa en memoria para frenar abusos; no se escribe en ningún sitio
    if (!(await env.LIMITE.limit({ key: req.headers.get('CF-Connecting-IP') ?? '-' })).success) return none(429);
    const raw = await req.text();
    if (raw.length > 300) return none(413);
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return none(400); }
    const v = Visit.safeParse(body);
    if (!v.success) return none(400);
    const { tipo, pagina, origen } = v.data;
    // Solo se cuentan páginas que existen
    if ((await env.ASSETS.fetch(new Request(new URL(pagina, url), { method: 'HEAD' }))).status !== 200) return none(400);
    const dia = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
    try {
      await env.DB.prepare('INSERT INTO eventos (dia, pagina, tipo, origen, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT (dia, pagina, tipo, origen) DO UPDATE SET n = n + 1').bind(dia, pagina, tipo, origen).run();
    } catch (err) {
      console.error('No se pudo sumar la visita', err instanceof Error ? err.message : '');
    }
    return none();
  },
};
