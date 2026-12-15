/**
 * Opiniones de clientes. Llegan como «pendientes», Dody comprueba en su panel que son de un cliente y solo entonces se publican,
 * tal como se escribieron. El correo sirve para comprobar quién escribe y nunca sale en la web.
 */
import { z } from 'zod';
import { notify } from './aviso';
import type { Env } from './index';
import { today } from './visita';

const line = (max: number) => z.string().max(max).transform((s) => s.replace(/\s+/g, ' ').trim());
export const Review = z.object({
  nota: z.number().int().min(1).max(5),
  nombre: line(60).pipe(z.string().min(2)),
  negocio: line(80).default(''),
  correo: z.string().trim().toLowerCase().max(120).pipe(z.email()),
  texto: z.string().max(1500).transform((s) => s.replace(/\r/g, '').replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()).pipe(z.string().min(20)),
  idioma: z.enum(['es', 'en', 'fr', 'de', 'it', 'pt']),
  acepto: z.literal(true),
  /** Casilla invisible: solo la rellenan los robots. */ web: z.string().max(200).default(''),
});
export interface Row { id: string; creada: string; estado: string; idioma: string; nota: number; nombre: string; negocio: string; texto: string; decidida: string | null; respuesta: string | null }
type Lang = z.infer<typeof Review>['idioma'];

const SAY: Record<Lang, { of: string; one: string; many: string; client: string; reply: string; got: (a: number, b: number, c: number, d: number) => string }> = {
  es: { of: 'de 5', one: 'opinión publicada', many: 'opiniones publicadas', client: 'Cliente comprobado', reply: 'Respuesta de Dody', got: (a, b, c, d) => `Recibidas: ${a}. Publicadas: ${b}. En comprobación: ${c}. No publicadas: ${d}.` },
  en: { of: 'out of 5', one: 'published review', many: 'published reviews', client: 'Verified client', reply: 'Reply from Dody', got: (a, b, c, d) => `Received: ${a}. Published: ${b}. Being checked: ${c}. Not published: ${d}.` },
  fr: { of: 'sur 5', one: 'avis publié', many: 'avis publiés', client: 'Client vérifié', reply: 'Réponse de Dody', got: (a, b, c, d) => `Reçus : ${a}. Publiés : ${b}. En cours de vérification : ${c}. Non publiés : ${d}.` },
  de: { of: 'von 5', one: 'veröffentlichte Bewertung', many: 'veröffentlichte Bewertungen', client: 'Geprüfter Kunde', reply: 'Antwort von Dody', got: (a, b, c, d) => `Eingegangen: ${a}. Veröffentlicht: ${b}. In Prüfung: ${c}. Nicht veröffentlicht: ${d}.` },
  it: { of: 'su 5', one: 'recensione pubblicata', many: 'recensioni pubblicate', client: 'Cliente verificato', reply: 'Risposta di Dody', got: (a, b, c, d) => `Ricevute: ${a}. Pubblicate: ${b}. In verifica: ${c}. Non pubblicate: ${d}.` },
  pt: { of: 'em 5', one: 'opinião publicada', many: 'opiniões publicadas', client: 'Cliente verificado', reply: 'Resposta de Dody', got: (a, b, c, d) => `Recebidas: ${a}. Publicadas: ${b}. Em verificação: ${c}. Não publicadas: ${d}.` },
};
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = (s: string) => s.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>';
const stars = (n: number, l: Lang) => `<span class="estre" style="--n:${n}" role="img" aria-label="${n.toLocaleString(l)} ${SAY[l].of}"><span>${STAR.repeat(5)}</span><span>${STAR.repeat(5)}</span></span>`;

/** Todo lo que se enseña. Si no hay ninguna publicada, devuelve vacío y la página deja su propio aviso. */
export function render(rows: Row[], counts: { estado: string; n: number }[], l: Lang): string {
  if (!rows.length) return '';
  const say = SAY[l], of = (k: string) => counts.find((c) => c.estado === k)?.n ?? 0, shown = of('publicada');
  const mean = Math.round((rows.reduce((t, r) => t + r.nota, 0) / rows.length) * 10) / 10;
  const when = (r: Row) => new Date(`${r.creada.slice(0, 10)}T12:00:00Z`).toLocaleDateString(l, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' });
  return `<p class="opi__m">${stars(mean, l)}<b>${mean.toLocaleString(l)} ${say.of}</b><span>${shown} ${shown === 1 ? say.one : say.many}</span></p>
<ul class="opi__l">${rows.map((r) => `<li>${stars(r.nota, l)}<blockquote${r.idioma === l ? '' : ` lang="${r.idioma}"`}>${text(r.texto)}</blockquote><p class="opi__q"><b>${esc(r.nombre)}</b>${r.negocio ? `<span>${esc(r.negocio)}</span>` : ''}<time datetime="${r.creada.slice(0, 10)}">${when(r)}</time><span class="opi__v">${say.client}</span></p>${r.respuesta ? `<div class="opi__r"><b>${say.reply}</b>${text(r.respuesta)}</div>` : ''}</li>`).join('')}</ul>
<p class="opi__c">${say.got(of('publicada') + of('pendiente') + of('rechazada'), shown, of('pendiente'), of('rechazada'))}</p>`;
}
const LANG = /^(en|fr|de|it|pt)$/;
export const langOf = (s: string | null | undefined): Lang => (LANG.test(s ?? '') ? s as Lang : 'es');
export async function published(env: Env, l: Lang): Promise<string> {
  const r = await env.DB.batch([
    env.DB.prepare("SELECT id, creada, estado, idioma, nota, nombre, negocio, texto, decidida, respuesta FROM resenas WHERE estado = 'publicada' ORDER BY creada DESC LIMIT 200").bind(),
    // La publicidad y lo que el propio autor retira no cuentan como opiniones recibidas
    env.DB.prepare("SELECT estado, COUNT(*) AS n FROM resenas WHERE COALESCE(motivo, '') NOT IN ('publicidad', 'pedido') GROUP BY 1").bind(),
  ]);
  return render((r[0]?.results ?? []) as unknown as Row[], (r[1]?.results ?? []) as unknown as { estado: string; n: number }[], l);
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' } });

/** POST /opiniones/enviar y GET /opiniones/lista */
export async function reviews(req: Request, env: Env, url: URL, later: (p: Promise<unknown>) => void): Promise<Response> {
  if (url.pathname === '/opiniones/lista' && req.method === 'GET') {
    const html = await published(env, langOf(url.searchParams.get('l')));
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=120', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" } });
  }
  if (url.pathname !== '/opiniones/enviar') return json({ error: 'no' }, 404);
  if (req.method !== 'POST') return json({ error: 'no' }, 405);
  if (req.headers.get('Origin') !== url.origin) return json({ error: 'no' }, 403);
  if (!(await env.LIMITE_OPINION.limit({ key: `opinion:${req.headers.get('CF-Connecting-IP') ?? '-'}` })).success) return json({ error: 'espera' }, 429);
  const raw = await req.text();
  if (raw.length > 8000) return json({ error: 'largo' }, 413);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return json({ error: 'datos' }, 400); }
  const v = Review.safeParse(body);
  if (!v.success) return json({ error: 'datos', campos: [...new Set(v.error.issues.map((i) => String(i.path[0] ?? '')))] }, 400);
  const d = v.data;
  // A un robot se le contesta lo mismo, para que no aprenda
  if (d.web) return json({ ok: true });
  const waiting = (await env.DB.batch([env.DB.prepare("SELECT COUNT(*) AS n FROM resenas WHERE estado = 'pendiente'").bind()]))[0]?.results?.[0]?.n as number ?? 0;
  if (waiting >= 300) return json({ error: 'espera' }, 503);
  // Si alguien pulsa dos veces, la segunda no crea otra opinión
  const done = await env.DB.prepare('INSERT OR IGNORE INTO resenas (id, creada, idioma, nota, nombre, negocio, correo, texto) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(crypto.randomUUID(), new Date().toISOString(), d.idioma, d.nota, d.nombre, d.negocio, d.correo, d.texto).run() as { meta?: { changes?: number } };
  if (done.meta?.changes && waiting < 5) later(notify(env, `Opinión nueva de ${d.nombre}: ${d.nota} de 5`, [`${d.nombre}${d.negocio ? ` (${d.negocio})` : ''} ha dejado una opinión en tu web con ${d.nota} de 5.`, 'Todavía no se ve en la web. Entra en tu panel, comprueba que es cliente tuyo y decide:', `${url.origin}/panel#opiniones`]));
  return json({ ok: true });
}

// ——— Panel privado ———
export const PROOFS = ['factura', 'proyecto', 'conversacion', 'llamada'] as const;
export const REASONS = ['no-cliente', 'insultos', 'datos', 'publicidad', 'pedido'] as const;
const id = z.uuid();
const Action = z.discriminatedUnion('accion', [
  z.object({ accion: z.literal('publicar'), id, prueba: z.enum(PROOFS) }),
  z.object({ accion: z.literal('rechazar'), id, motivo: z.enum(REASONS) }),
  z.object({ accion: z.literal('responder'), id, respuesta: z.string().trim().max(1000) }),
]);
const EMPTY = "nombre = '', negocio = '', correo = '', texto = '', respuesta = NULL";

/** GET y POST /panel/opiniones. La sesión ya está comprobada. */
export async function manage(req: Request, env: Env, url: URL): Promise<Response> {
  if (req.method === 'GET') {
    const r = await env.DB.batch([env.DB.prepare("SELECT id, creada, estado, idioma, nota, nombre, negocio, correo, texto, prueba, motivo, decidida, respuesta FROM resenas WHERE texto <> '' ORDER BY estado = 'pendiente' DESC, creada DESC LIMIT 300").bind()]);
    return json({ opiniones: r[0]?.results ?? [] });
  }
  if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return json({ error: 'no' }, 403);
  let body: unknown;
  try { body = JSON.parse((await req.text()).slice(0, 4000)); } catch { return json({ error: 'datos' }, 400); }
  const v = Action.safeParse(body);
  if (!v.success) return json({ error: 'datos' }, 400);
  const a = v.data, now = new Date().toISOString();
  // El texto del cliente no se puede cambiar desde ningún sitio: solo publicar, no publicar o responder debajo
  const q = a.accion === 'publicar' ? env.DB.prepare("UPDATE resenas SET estado = 'publicada', prueba = ?, motivo = NULL, decidida = ? WHERE id = ? AND texto <> ''").bind(a.prueba, now, a.id)
    : a.accion === 'responder' ? env.DB.prepare("UPDATE resenas SET respuesta = ? WHERE id = ? AND estado = 'publicada'").bind(a.respuesta || null, a.id)
      // Si lo pide quien la escribió, sus datos se borran en el momento
      : a.motivo === 'pedido' ? env.DB.prepare(`UPDATE resenas SET estado = 'rechazada', motivo = ?, decidida = ?, ${EMPTY} WHERE id = ?`).bind(a.motivo, now, a.id)
        : env.DB.prepare("UPDATE resenas SET estado = 'rechazada', motivo = ?, decidida = ? WHERE id = ? AND texto <> ''").bind(a.motivo, now, a.id);
  const done = await q.run() as { meta?: { changes?: number } };
  return done.meta?.changes ? json({ ok: true }) : json({ error: 'no existe' }, 404);
}
/** Lo no publicado pierde sus datos a los 30 días, y lo que sigue pendiente, al año. Solo queda el recuento. */
export const clean = (env: Env) => {
  const ago = (n: number) => today(new Date(Date.now() - n * 864e5));
  return env.DB.prepare(`UPDATE resenas SET motivo = COALESCE(motivo, 'no-cliente'), estado = 'rechazada', ${EMPTY} WHERE texto <> '' AND ((estado = 'rechazada' AND decidida < ?) OR (estado = 'pendiente' AND creada < ?))`).bind(ago(30), ago(365));
};
