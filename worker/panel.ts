/** Panel privado: entrada con clave y datos resumidos. Sin la clave no se responde nada. */
import type { Env } from './index';
import { notify } from './aviso';
import { campanas } from './campanas';
import { negocio } from './negocio';
import { manage } from './resenas';
import { review } from './revision';

const NAME = '__Host-panel', DEVICE = '__Host-aparato', DAYS = 180, DEVICE_DAYS = 365, CODE_MIN = 10, CODE_TRIES = 5;
/** Intentos al día con la clave corta, entre todo el mundo. La clave larga del archivo de acceso entra siempre. */
export const TRIES = 8;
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
async function signed(req: Request, env: Env, name: string, what: (until: string) => string): Promise<boolean> {
  const c = new RegExp(`(?:^|; )${name}=(\\d+)\\.([\\w-]+)`).exec(req.headers.get('Cookie') ?? '');
  return !!env.PANEL_CLAVE && env.PANEL_CLAVE.length >= 32 && !!c && +c[1]! > Date.now() && same(c[2]!, await sign(env.PANEL_CLAVE, what(c[1]!)));
}
export const inside = (req: Request, env: Env) => signed(req, env, NAME, (u) => u);
/** Aparato en el que ya se escribió el código del correo: con la clave corta entra sin pedirlo otra vez durante un año. */
const known = (req: Request, env: Env) => signed(req, env, DEVICE, (u) => `aparato:${u}`);
async function cookies(env: Env, device: boolean) {
  const until = String(Date.now() + DAYS * 864e5), out = [`${NAME}=${until}.${await sign(env.PANEL_CLAVE!, until)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`];
  if (device) { const d = String(Date.now() + DEVICE_DAYS * 864e5); out.push(`${DEVICE}=${d}.${await sign(env.PANEL_CLAVE!, `aparato:${d}`)}; Path=/; Max-Age=${DEVICE_DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`); }
  return out;
}
const withCookies = (body: unknown, list: string[]) => { const r = json(body); for (const c of list) r.headers.append('Set-Cookie', c); return r; };
const json = (body: unknown, status = 200, more: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff', ...more } });

const back = (days: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date(Date.now() - days * 864e5));

const device = (req: Request) => { const a = req.headers.get('User-Agent') ?? '', c = (req as Request & { cf?: { city?: string; country?: string } }).cf; return `${/iPhone|iPad/.test(a) ? 'un iPhone o iPad' : /Android/.test(a) ? 'un Android' : /Windows/.test(a) ? 'un ordenador con Windows' : /Macintosh/.test(a) ? 'un Mac' : 'un aparato sin identificar'}${c?.city ? `, cerca de ${c.city}${c.country ? ` (${c.country})` : ''}` : ''}`; };

/** La clave corta se puede adivinar probando: cada intento se apunta antes de mirarla y al octavo se cierra hasta el día siguiente. */
async function short(key: string, env: Env): Promise<'si' | 'no' | 'cerrada'> {
  if (!env.PANEL_CORTA) return 'no';
  const day = back(0), row = await env.DB.prepare('INSERT INTO intentos (dia, n) VALUES (?, 1) ON CONFLICT (dia) DO UPDATE SET n = n + 1 RETURNING n').bind(day).first<{ n: number }>();
  const n = row?.n ?? Infinity;
  if (n > TRIES) return 'cerrada';
  if (await same(key, env.PANEL_CORTA)) { await env.DB.prepare('UPDATE intentos SET n = n - 1 WHERE dia = ?').bind(day).run(); return 'si'; }
  if (n === TRIES) await notify(env, 'Alguien ha fallado la clave de tu panel 8 veces', ['La clave corta queda cerrada hasta mañana. Nadie ha entrado con esos intentos.', 'Si eras tú, entra con el botón de tu archivo panel-acceso.html: ese funciona siempre. Si no eras tú, conviene cambiar la clave corta por otra más larga.']);
  return 'no';
}

export async function panel(req: Request, env: Env, url: URL): Promise<Response> {
  if (url.pathname === '/panel/entrar' || url.pathname === '/panel/salir') {
    if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return json({ error: 'no' }, 403);
    if (url.pathname === '/panel/salir') return json({ ok: true }, 200, { 'Set-Cookie': `${NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict` });
    if (!(await env.LIMITE.limit({ key: `panel:${req.headers.get('CF-Connecting-IP') ?? '-'}` })).success) return json({ error: 'espera' }, 429);
    const key = (await req.text()).slice(0, 200);
    if (!env.PANEL_CLAVE || env.PANEL_CLAVE.length < 32 || !key) return json({ error: 'clave' }, 401);
    if (await same(key, env.PANEL_CLAVE)) return withCookies({ ok: true }, await cookies(env, false));
    const r = await short(key, env);
    if (r !== 'si') return json({ error: r === 'no' ? 'clave' : 'cerrada' }, r === 'no' ? 401 : 423);
    if (await known(req, env)) return withCookies({ ok: true }, await cookies(env, false));
    // Aparato nuevo: la clave corta sola no basta, hace falta el código que llega al correo
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0]! % 1e6).padStart(6, '0'), id = crypto.randomUUID();
    await env.DB.prepare('INSERT INTO codigos (id, huella, hasta) VALUES (?, ?, ?)').bind(id, await sign(env.PANEL_CLAVE, `codigo:${id}:${code}`), Date.now() + CODE_MIN * 6e4).run();
    const sent = await notify(env, `Tu código para entrar en el panel: ${code}`, [`Código: ${code}`, `Sirve durante ${CODE_MIN} minutos y solo una vez. Lo ha pedido ${device(req)}, el ${new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'long', timeStyle: 'short' })}.`, 'Si no has sido tú, alguien sabe tu clave corta: no le des este código a nadie y cambia la clave corta hoy mismo. Sin el código no puede entrar.']);
    if (!sent) { await env.DB.prepare('DELETE FROM codigos WHERE id = ?').bind(id).run(); return json({ error: 'correo' }, 503); }
    return json({ codigo: id }, 202);
  }
  if (url.pathname === '/panel/codigo') {
    if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return json({ error: 'no' }, 403);
    if (!(await env.LIMITE.limit({ key: `codigo:${req.headers.get('CF-Connecting-IP') ?? '-'}` })).success || !env.PANEL_CLAVE) return json({ error: 'espera' }, 429);
    const b = /^\{"id":"([0-9a-f-]{36})","codigo":"(\d{6})"\}$/.exec((await req.text()).slice(0, 120));
    if (!b) return json({ error: 'codigo' }, 400);
    const row = await env.DB.prepare('UPDATE codigos SET fallos = fallos + 1 WHERE id = ? AND hasta > ? AND fallos < ? RETURNING huella').bind(b[1], Date.now(), CODE_TRIES).first<{ huella: string }>();
    if (!row) return json({ error: 'caducado' }, 410);
    if (!(await same(row.huella, await sign(env.PANEL_CLAVE, `codigo:${b[1]}:${b[2]}`)))) return json({ error: 'codigo' }, 401);
    await env.DB.prepare('DELETE FROM codigos WHERE id = ?').bind(b[1]).run();
    return withCookies({ ok: true }, await cookies(env, true));
  }
  if (!['/panel/datos', '/panel/opiniones', '/panel/revisar', '/panel/negocio', '/panel/aplicaciones', '/panel/campanas'].includes(url.pathname)) return json({ error: 'no' }, 404);
  if (!(await inside(req, env))) return json({ error: 'clave' }, 401);
  if (url.pathname === '/panel/opiniones') return manage(req, env, url);
  if (url.pathname === '/panel/negocio') return negocio(req, env, url).catch((err: unknown) => { console.error('Documentos', err instanceof Error ? err.message : ''); return json({ error: 'fallo' }, 500); });
  if (url.pathname === '/panel/campanas') return campanas(req, env, url).catch((err: unknown) => { console.error('Campañas', err instanceof Error ? err.message : ''); return json({ error: 'fallo' }, 500); });
  if (url.pathname === '/panel/revisar') {
    if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return json({ error: 'no' }, 403);
    if (!(await env.LIMITE_OPINION.limit({ key: 'revisar' })).success) return json({ error: 'espera' }, 429);
    return json({ revision: await review(env) });
  }
  const days = ([1, 7, 30, 90, 365] as const).find((d) => String(d) === url.searchParams.get('dias')) ?? 30;
  if (url.pathname === '/panel/aplicaciones') {
    try { return json({ dias: days, ...(await env.OTROS!.aplicaciones(days) as object) }); } catch (err) { console.error('Aplicaciones', err instanceof Error ? err.message : ''); return json({ error: 'fallo' }, 502); }
  }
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
