/**
 * Campañas de temporada desde el panel. Se guardan aquí como borrador (apagadas) y solo cambian precios de verdad cuando
 * Dody las enciende. Al encender o apagar se escriben en DNI Directos y DNI Growth por el puente interno (OTROS), queda
 * apuntado en `registro` y llega un correo. La campaña empieza y termina sola por fecha.
 */
import { z } from 'zod';
import type { Env } from './index';
import { notify } from './aviso';
import { PLANTILLAS, medianoche, sumaDias } from '../src/campanas';

const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { 'Cache-Control': 'no-store' } });
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const Guardar = z.object({
  accion: z.literal('guardar'),
  id: z.string().regex(/^[a-z0-9-]{3,60}$/).optional(),
  plantilla: z.enum(PLANTILLAS.map((p) => p.id) as [string, ...string[]]),
  nombre: z.string().trim().min(3).max(40),
  titular: z.string().trim().min(5).max(120),
  empieza: z.string().regex(FECHA),
  termina: z.string().regex(FECHA),
  apps: z.object({ directos: z.number().int().min(0).max(60), growth: z.number().int().min(0).max(50) }),
}).strict();
const Accion = z.object({ accion: z.enum(['encender', 'apagar', 'borrar']), id: z.string().regex(/^[a-z0-9-]{3,60}$/) }).strict();

interface Fila { id: string; plantilla: string; nombre: string; titular: string; empieza: number; termina: number; apps: string; encendida: number; cambiada: string }
const fila = (r: Fila) => ({ ...r, apps: JSON.parse(r.apps) as Record<string, number>, encendida: r.encendida === 1 });
const dia = (ms: number) => new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'long' }).format(ms);
const apunta = (env: Env, que: string, detalle: unknown) => env.DB.prepare('INSERT INTO registro (cuando, que, detalle) VALUES (?, ?, ?)').bind(new Date().toISOString(), que, JSON.stringify(detalle)).run();

export async function campanas(req: Request, env: Env, url: URL): Promise<Response> {
  if (!env.OTROS) return json({ error: 'apps' }, 503);
  if (req.method === 'GET') {
    const [rows, limites, enApps] = await Promise.all([
      env.DB.prepare('SELECT * FROM campanas ORDER BY empieza DESC LIMIT 60').all<Fila>(),
      env.OTROS.limites().catch(() => null),
      env.OTROS.campanas().catch(() => null),
    ]);
    const log = await env.DB.prepare("SELECT cuando, que, detalle FROM registro WHERE que LIKE 'campaña%' ORDER BY id DESC LIMIT 20").all();
    return json({ campanas: rows.results.map(fila), limites, enApps, registro: log.results, ahora: Date.now() });
  }
  if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return json({ error: 'no' }, 403);
  const body: unknown = await req.json().catch(() => null);

  const g = Guardar.safeParse(body);
  if (g.success) {
    const b = g.data, empieza = medianoche(b.empieza), termina = medianoche(sumaDias(b.termina, 1));
    if (!(termina > empieza) || termina - empieza > 45 * 864e5) return json({ error: 'fechas' }, 422);
    if (termina < Date.now()) return json({ error: 'pasada' }, 422);
    if (b.id) {
      const was = await env.DB.prepare('SELECT encendida FROM campanas WHERE id = ?').bind(b.id).first<{ encendida: number }>();
      if (!was) return json({ error: 'no' }, 404);
      if (was.encendida) return json({ error: 'encendida' }, 409);
    }
    const id = b.id ?? `${b.plantilla}-${b.empieza.slice(0, 4)}-${crypto.randomUUID().slice(0, 6)}`;
    await env.DB.prepare(`INSERT INTO campanas (id, plantilla, nombre, titular, empieza, termina, apps, encendida, cambiada) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
      ON CONFLICT(id) DO UPDATE SET plantilla = excluded.plantilla, nombre = excluded.nombre, titular = excluded.titular, empieza = excluded.empieza, termina = excluded.termina, apps = excluded.apps, cambiada = excluded.cambiada`)
      .bind(id, b.plantilla, b.nombre, b.titular, empieza, termina, JSON.stringify(b.apps), new Date().toISOString()).run();
    await apunta(env, 'campaña guardada', { id, nombre: b.nombre, apps: b.apps, empieza: b.empieza, termina: b.termina });
    return json({ ok: true, id });
  }

  const a = Accion.safeParse(body);
  if (!a.success) return json({ error: 'datos' }, 400);
  const r = await env.DB.prepare('SELECT * FROM campanas WHERE id = ?').bind(a.data.id).first<Fila>();
  if (!r) return json({ error: 'no' }, 404);
  const c = fila(r), now = Date.now(), tema = PLANTILLAS.find((p) => p.id === c.plantilla)?.tema ?? 'septiembre';

  if (a.data.accion === 'borrar') {
    if (c.encendida) return json({ error: 'encendida' }, 409);
    await env.OTROS.borraCampana(c.id);
    await env.DB.prepare('DELETE FROM campanas WHERE id = ?').bind(c.id).run();
    await apunta(env, 'campaña borrada', { id: c.id, nombre: c.nombre });
    return json({ ok: true });
  }

  if (a.data.accion === 'encender') {
    if (c.termina <= now) return json({ error: 'pasada' }, 422);
    const otras = await env.DB.prepare('SELECT nombre FROM campanas WHERE encendida = 1 AND id != ? AND empieza < ? AND termina > ?').bind(c.id, c.termina, c.empieza).first<{ nombre: string }>();
    if (otras) return json({ error: 'solapa', con: otras.nombre }, 409);
  }
  const on = a.data.accion === 'encender';
  // Apagar una campaña que ya ha empezado la termina ahora: así sigue contando para el precio más bajo de 30 días.
  const termina = !on && c.empieza <= now ? Math.min(c.termina, now) : c.termina;
  const keep = !on && c.empieza <= now;
  let escrito: unknown;
  try {
    escrito = await env.OTROS.campana({ id: c.id, name: c.nombre, headline: c.titular, theme: tema, percent: 0, starts_at: c.empieza, ends_at: termina, enabled: on || keep }, c.apps);
  } catch (err) {
    console.error('Campaña', err instanceof Error ? err.message : '');
    return json({ error: 'apps' }, 502);
  }
  await env.DB.prepare('UPDATE campanas SET encendida = ?, termina = ?, cambiada = ? WHERE id = ?').bind(on ? 1 : 0, termina, new Date().toISOString(), c.id).run();
  await apunta(env, on ? 'campaña encendida' : 'campaña apagada', { id: c.id, nombre: c.nombre, apps: c.apps, escrito });
  const apps = Object.entries(c.apps).filter(([, p]) => p > 0).map(([k, p]) => `${k === 'directos' ? 'DNI Directos' : 'DNI Growth'} hasta −${p} %`).join(' · ');
  await notify(env, on ? `Campaña encendida: ${c.nombre}` : `Campaña apagada: ${c.nombre}`, on
    ? [`${apps}, solo en el primer pago.`, `Empieza el ${dia(c.empieza)} y termina sola el ${dia(c.termina - 1)}.`, 'Puedes apagarla cuando quieras desde el panel, pestaña Campañas.']
    : [keep ? 'Se ha terminado ahora: desde este momento todos pagan el precio de siempre.' : 'No había empezado: no ha cambiado ningún precio.']).catch(() => false);
  return json({ ok: true, escrito });
}
