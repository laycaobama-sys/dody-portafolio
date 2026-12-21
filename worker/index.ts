/**
 * La web son archivos fijos. Este programa añade el recuento anónimo de visitas (/e), qué robots leen cada página, los vídeos
 * por trozos que necesita el iPhone, las opiniones de clientes, la revisión diaria y el panel privado. Si algo falla, la página sale igual.
 */
import { counts, robot, today, Visit, type Place } from './visita';
import { inside, panel } from './panel';
import { clean, langOf, published, reviews } from './resenas';
import { review } from './revision';

interface Stmt { bind(...v: unknown[]): Stmt; run(): Promise<unknown>; first<T>(): Promise<T | null>; all<T = Record<string, unknown>>(): Promise<{ results: T[] }> }
interface Limit { limit(o: { key: string }): Promise<{ success: boolean }> }
export interface Env {
  ASSETS: { fetch(r: Request): Promise<Response> };
  DB: { prepare(q: string): Stmt; batch(s: Stmt[]): Promise<{ results?: Record<string, unknown>[] }[]> };
  LIMITE: Limit;
  LIMITE_OPINION: Limit;
  OTROS?: {
    resumen(days: number): Promise<unknown>; aplicaciones(days: number): Promise<unknown>; limites(): Promise<unknown>; campanas(): Promise<unknown>;
    campana(c: { id: string; name: string; headline: string; theme: string; percent: number; starts_at: number; ends_at: number; enabled: boolean }, en: Record<string, number>): Promise<unknown>;
    borraCampana(id: string): Promise<void>;
  };
  CORREO?: { send(m: { from: { email: string; name: string }; to: string; subject: string; text: string }): Promise<unknown> };
  /** Clave larga del archivo de acceso. También firma las sesiones. */
  PANEL_CLAVE?: string;
  /** Clave corta, para escribirla a mano. Con límite de intentos. */
  PANEL_CORTA?: string;
  AVISO_A?: string;
}
interface Ctx { waitUntil(p: Promise<unknown>): void }
declare class HTMLRewriter { on(s: string, h: { element(e: { setInnerContent(c: string, o: { html: boolean }): void }): void }): this; transform(r: Response): Response }

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor/i;
const none = (status = 204) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
const SUM = 'INSERT INTO dims (dia, dim, valor, pagina, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT (dia, dim, valor, pagina) DO UPDATE SET n = n + 1';
const ip = (r: Request) => r.headers.get('CF-Connecting-IP') ?? '-';

async function count(req: Request, env: Env, url: URL): Promise<Response> {
  if (req.method !== 'POST') return none(405);
  if (req.headers.get('Origin') !== url.origin) return none(403);
  const ua = req.headers.get('User-Agent') ?? 'bot';
  if (BOT.test(ua)) return none();
  // La IP solo se usa en memoria para frenar abusos; no se escribe en ningún sitio
  if (!(await env.LIMITE.limit({ key: ip(req) })).success) return none(429);
  const raw = await req.text();
  if (raw.length > 300) return none(413);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return none(400); }
  const v = Visit.safeParse(body);
  if (!v.success) return none(400);
  // Las visitas de quien lleva la web no cuentan
  if (await inside(req, env)) return none();
  const { tipo, pagina, origen } = v.data;
  // Solo se cuentan páginas que existen
  if ((await env.ASSETS.fetch(new Request(new URL(pagina, url), { method: 'HEAD' }))).status !== 200) return none(400);
  const dia = today();
  try {
    await env.DB.batch([
      ...(tipo === 'salida' ? [] : [env.DB.prepare('INSERT INTO eventos (dia, pagina, tipo, origen, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT (dia, pagina, tipo, origen) DO UPDATE SET n = n + 1').bind(dia, pagina, tipo, origen)]),
      ...counts(v.data, ua, (req as Request & { cf?: Place }).cf ?? {}).map(([dim, valor, p]) => env.DB.prepare(SUM).bind(dia, dim, valor, p)),
    ]);
  } catch (err) {
    console.error('No se pudo sumar la visita', err instanceof Error ? err.message : '');
  }
  return none();
}

/** El iPhone solo reproduce un vídeo si el servidor sabe entregarlo por trozos. */
async function video(req: Request, env: Env): Promise<Response> {
  const res = await env.ASSETS.fetch(new Request(req.url, { method: req.method })), m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range') ?? '');
  const head = new Headers(res.headers);
  head.set('Accept-Ranges', 'bytes');
  if (res.status !== 200 || !m || req.method !== 'GET' || (!m[1] && !m[2])) return new Response(res.body, { status: res.status, headers: head });
  const all = await res.arrayBuffer(), size = all.byteLength;
  const a = m[1] ? +m[1] : Math.max(0, size - +m[2]!), b = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (a > b || a >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  head.set('Content-Range', `bytes ${a}-${b}/${size}`);
  head.set('Content-Length', String(b - a + 1));
  return new Response(all.slice(a, b + 1), { status: 206, headers: head });
}

/** Las páginas de opiniones salen con ellas ya escritas, para que también las lean los buscadores. */
const WITH_REVIEWS = /^\/(?:opiniones|en\/reviews)$/;
async function filled(req: Request, env: Env, url: URL): Promise<Response> {
  const res = await env.ASSETS.fetch(new Request(url, { method: req.method }));
  if (res.status !== 200 || req.method !== 'GET') return res;
  const html = await published(env, langOf(url.pathname.split('/')[1])).catch(() => '');
  if (!html) return res;
  const head = new Headers(res.headers);
  // La lista cambia sin que cambie el archivo: la versión guardada en el navegador no vale
  head.delete('ETag');
  return new HTMLRewriter().on('[data-opis]', { element: (e) => e.setInnerContent(html, { html: true }) }).transform(new Response(res.body, { status: 200, headers: head }));
}

async function page(req: Request, env: Env, ctx: Ctx, url: URL): Promise<Response> {
  const res = await (WITH_REVIEWS.test(url.pathname) ? filled(req, env, url) : env.ASSETS.fetch(req)), who = req.method === 'GET' && res.status === 200 ? robot(req.headers.get('User-Agent') ?? '') : undefined;
  if (who && /^\/[a-z0-9/.-]{0,79}$/.test(url.pathname) && /html|markdown|plain|xml/.test(res.headers.get('Content-Type') ?? '')) ctx.waitUntil((async () => {
    if ((await env.LIMITE.limit({ key: `${who}:${ip(req)}` })).success) await env.DB.prepare(SUM).bind(today(), 'robot', who, url.pathname).run();
  })().catch(() => {}));
  return res;
}

export default {
  async fetch(req: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/e') return count(req, env, url);
    if (url.pathname.startsWith('/panel/')) return panel(req, env, url);
    if (url.pathname === '/opiniones/lista' || url.pathname === '/opiniones/enviar') return reviews(req, env, url, (p) => ctx.waitUntil(p)).catch(() => none(500));
    if (url.pathname.startsWith('/video/') && url.pathname.endsWith('.mp4')) return video(req, env);
    return page(req, env, ctx, url);
  },
  /** Cada madrugada: borra lo que ya no hace falta y revisa que todo funcione. */
  async scheduled(_: unknown, env: Env): Promise<void> {
    const d = new Date();
    d.setUTCMonth(d.getUTCMonth() - 25);
    await env.DB.batch([...['eventos', 'dims', 'revisiones', 'intentos'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE dia < ?`).bind(today(d))), env.DB.prepare('DELETE FROM codigos WHERE hasta < ?').bind(Date.now()), clean(env)]);
    await review(env);
  },
};
