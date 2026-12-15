/** Panel privado: entrada con clave y datos resumidos. Sin la clave no se responde nada. */
import type { Env } from './index';
import { manage } from './resenas';
import { review } from './revision';

const NAME = '__Host-panel', DAYS = 180;
const text = new TextEncoder();
const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sha = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', text.encode(s)));
/** Compara sin dar pistas por el tiempo que tarda. */
async function same(a: string, b: string) {
  const [x, y] = await Promise.all([sha(a), sha(b)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i]! ^ y[i]!;
  return d === 0;
}
async function sign(secret: string, what: string) {
  const key = await crypto.subtle.importKey('raw', text.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, text.encode(`panel:${what}`)));
}
export async function inside(req: Request, env: Env): Promise<boolean> {
  const c = new RegExp(`(?:^|; )${NAME}=(\\d+)\\.([\\w-]+)`).exec(req.headers.get('Cookie') ?? '');
  return !!env.PANEL_CLAVE && env.PANEL_CLAVE.length >= 32 && !!c && +c[1]! > Date.now() && same(c[2]!, await sign(env.PANEL_CLAVE, c[1]!));
}
const json = (body: unknown, status = 200, more: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff', ...more } });

const back = (days: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date(Date.now() - days * 864e5));

export async function panel(req: Request, env: Env, url: URL): Promise<Response> {
  if (url.pathname === '/panel/entrar' || url.pathname === '/panel/salir') {
    if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return json({ error: 'no' }, 403);
    if (url.pathname === '/panel/salir') return json({ ok: true }, 200, { 'Set-Cookie': `${NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict` });
    if (!(await env.LIMITE.limit({ key: `panel:${req.headers.get('CF-Connecting-IP') ?? '-'}` })).success) return json({ error: 'espera' }, 429);
    const key = (await req.text()).slice(0, 200);
    if (!env.PANEL_CLAVE || env.PANEL_CLAVE.length < 32 || !(await same(key, env.PANEL_CLAVE))) return json({ error: 'clave' }, 401);
    const until = String(Date.now() + DAYS * 864e5);
    return json({ ok: true }, 200, { 'Set-Cookie': `${NAME}=${until}.${await sign(env.PANEL_CLAVE, until)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict` });
  }
  if (!['/panel/datos', '/panel/opiniones', '/panel/revisar'].includes(url.pathname)) return json({ error: 'no' }, 404);
  if (!(await inside(req, env))) return json({ error: 'clave' }, 401);
  if (url.pathname === '/panel/opiniones') return manage(req, env, url);
  if (url.pathname === '/panel/revisar') {
    if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return json({ error: 'no' }, 403);
    if (!(await env.LIMITE_OPINION.limit({ key: 'revisar' })).success) return json({ error: 'espera' }, 429);
    return json({ revision: await review(env) });
  }
  const days = ([1, 7, 30, 90, 365] as const).find((d) => String(d) === url.searchParams.get('dias')) ?? 30;
  const from = back(days - 1), before = back(days * 2 - 1);
  const q = (sql: string, ...v: unknown[]) => env.DB.prepare(sql).bind(...v);
  const r = await env.DB.batch([
    q("SELECT dia, tipo, origen = 'interno' AS dentro, SUM(n) AS n FROM eventos WHERE dia >= ? GROUP BY 1, 2, 3 ORDER BY 1", before),
    q('SELECT origen, tipo, SUM(n) AS n FROM eventos WHERE dia >= ? GROUP BY 1, 2', from),
    q("SELECT pagina, SUM(CASE WHEN tipo = 'ver' THEN n ELSE 0 END) AS vistas, SUM(CASE WHEN tipo = 'ver' AND origen <> 'interno' THEN n ELSE 0 END) AS entradas, SUM(CASE WHEN tipo IN ('whatsapp', 'telefono', 'correo', 'formulario') THEN n ELSE 0 END) AS contactos FROM eventos WHERE dia >= ? GROUP BY 1 ORDER BY 2 DESC LIMIT 40", from),
    q("SELECT dim, valor, SUM(n) AS n FROM dims WHERE dia >= ? AND dim <> 'robot' GROUP BY 1, 2 ORDER BY 3 DESC", from),
    q("SELECT pagina, dim, valor, SUM(n) AS n FROM dims WHERE dia >= ? AND dim IN ('tiempo', 'lectura') GROUP BY 1, 2, 3", from),
    q("SELECT valor AS robot, SUM(n) AS n, COUNT(DISTINCT pagina) AS paginas, MAX(dia) AS ultimo FROM dims WHERE dia >= ? AND dim = 'robot' GROUP BY 1 ORDER BY 2 DESC", from),
    q('SELECT MIN(dia) AS desde FROM eventos'),
    q('SELECT MIN(dia) AS desde FROM dims'),
    q('SELECT dia, hora, ok, detalle FROM revisiones ORDER BY dia DESC LIMIT 30'),
  ]);
  const rows = (i: number) => r[i]?.results ?? [];
  let others: unknown = null;
  try { others = await env.OTROS?.resumen(days); } catch (err) { console.error('No se pudieron leer los otros proyectos', err instanceof Error ? err.message : ''); }
  return json({ dias: days, desde: from, hoy: back(0), antes: before, leido: new Date().toISOString(), porDia: rows(0), origenes: rows(1), paginas: rows(2), dims: rows(3), retencion: rows(4), robots: rows(5), inicio: rows(6)[0]?.desde ?? null, inicioDetalle: rows(7)[0]?.desde ?? null, otros: others, revisiones: rows(8).map((x, i) => ({ dia: x.dia, hora: x.hora, ok: x.ok === 1, detalle: i ? [] : JSON.parse(String(x.detalle)) })) });
}
