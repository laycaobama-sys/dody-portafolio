/**
 * Lee cuántas visitas tienen los otros proyectos, y nada más. Va aparte de la web a propósito: esas bases de datos
 * guardan clientes, así que solo este programa puede abrirlas. No tiene dirección en internet y solo devuelve totales por día.
 */
import { WorkerEntrypoint } from 'cloudflare:workers';

interface Stmt { bind(...v: unknown[]): Stmt; all(): Promise<{ results: Record<string, unknown>[] }> }
interface Db { prepare(q: string): Stmt }
interface Env { DIRECTOS: Db; GYM: Db; GROWTH: Db }

const day = (back: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date(Date.now() - back * 864e5));
const safe = async (p: Promise<{ results: Record<string, unknown>[] }>) => { try { return (await p).results; } catch (e) { console.error('Lectura fallida', e instanceof Error ? e.message : ''); return null; } };

export default class extends WorkerEntrypoint<Env> {
  override fetch() { return new Response(null, { status: 404 }); }
  async resumen(days: number) {
    const n = Math.min(365, Math.max(1, Math.trunc(days))), from = day(n - 1), ms = Date.parse(`${from}T00:00:00+01:00`);
    const [directos, gym, altas, growth] = await Promise.all([
      safe(this.env.DIRECTOS.prepare('SELECT day AS dia, SUM(views) AS n, SUM(visits) AS visitas FROM page_views_daily WHERE day >= ? GROUP BY 1 ORDER BY 1').bind(from).all()),
      safe(this.env.GYM.prepare("SELECT date(ts / 1000, 'unixepoch') AS dia, COUNT(*) AS n FROM events WHERE type = 'visit' AND ts >= ? GROUP BY 1 ORDER BY 1").bind(ms).all()),
      safe(this.env.GYM.prepare("SELECT COUNT(*) AS n FROM events WHERE type = 'signup' AND ts >= ?").bind(ms).all()),
      safe(this.env.GROWTH.prepare("SELECT substr(created_at, 1, 10) AS dia, COUNT(*) AS n FROM product_events WHERE event = 'audit_started' AND created_at >= ? GROUP BY 1 ORDER BY 1").bind(from).all()),
    ]);
    return { directos, gym, gymAltas: altas?.[0]?.n ?? null, growth };
  }
}
