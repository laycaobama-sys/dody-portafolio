/**
 * Lee las cifras de los otros proyectos para el panel y escribe sus campañas de temporada, y nada más. Va aparte de la
 * web a propósito: esas bases de datos guardan clientes, así que solo este programa puede abrirlas. No tiene dirección en
 * internet y solo devuelve totales: ni correos, ni nombres, ni nada que identifique a una persona. Lo único que escribe
 * es la tabla `campaigns` de cada aplicación.
 */
import { WorkerEntrypoint } from 'cloudflare:workers';

type Rows = Record<string, unknown>[];
interface Stmt { bind(...v: unknown[]): Stmt; all(): Promise<{ results: Rows }>; run(): Promise<unknown> }
interface Db { prepare(q: string): Stmt; batch(s: Stmt[]): Promise<unknown> }
interface Env { DIRECTOS: Db; GYM: Db; GROWTH: Db }

const day = (back: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date(Date.now() - back * 864e5));
const safe = async (p: Promise<{ results: Rows }>) => { try { return (await p).results; } catch (e) { console.error('Lectura fallida', e instanceof Error ? e.message : ''); return null; } };
const num = (r: Rows | null, k = 'n') => (r?.[0]?.[k] == null ? null : Number(r[0][k]));
const days = (n: number) => Math.min(365, Math.max(1, Math.trunc(n)));

/** Una cifra de una aplicación. Si la consulta falla, es null y el panel dice que no se ha podido leer. */
export interface Ficha {
  usuarios: number | null; altas: number | null; activos: number | null; bloqueados: number | null;
  planes: Rows | null; dePago: number | null; mensualCents: number | null; mensualEstimado: boolean;
  cobradoCents: number | null; impagos: number | null; bajas: number | null; enPrueba: number | null; aMano: number | null;
  avisos: number | null; pendientes: number | null; uso: { nombre: string; n: number | null }[]; altasDia: Rows | null;
}

/** Una campaña tal como la guarda cada aplicación en su tabla `campaigns`. Lo único que este programa escribe. */
export interface Campana { id: string; name: string; headline: string; theme: string; percent: number; starts_at: number; ends_at: number; enabled: boolean }
export const CAMPANA_APPS = ['directos', 'growth'] as const;
const DB_DE = { directos: 'DIRECTOS', growth: 'GROWTH' } as const;
const okId = (id: string) => /^[a-z0-9-]{3,60}$/.test(id);

export default class extends WorkerEntrypoint<Env> {
  override fetch() { return new Response(null, { status: 404 }); }

  /** Lo que cuesta hoy cada plan de pago y cuánto puede rebajarse como mucho, para enseñar el precio antes de encender nada. */
  async limites() {
    const directos = await fetch('https://dnidirectos.com/v1/campaign', { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8000) })
      .then((r) => (r.ok ? r.json() : null), () => null) as { founderOpen: boolean; catalog: unknown[] } | null;
    const growth = await safe(this.env.GROWTH.prepare('SELECT code AS id, name AS label, price_eur_month AS mes, price_eur_year AS ano FROM plans WHERE active = 1 AND price_eur_month > 0 ORDER BY price_eur_month').all());
    return { directos, growth: growth && { tope: 50, iva: 'aparte', planes: growth } };
  }

  /** Escribe una campaña en las aplicaciones elegidas (en las demás la deja apagada). Devuelve lo que ha quedado escrito en cada una. */
  async campana(c: Campana, en: Record<string, number>) {
    if (!okId(c.id) || !(c.ends_at > c.starts_at)) throw new Error('campaña no válida');
    const out: Record<string, unknown> = {};
    for (const app of CAMPANA_APPS) {
      const db = this.env[DB_DE[app]], pct = Math.max(0, Math.min(app === 'growth' ? 50 : 60, Math.trunc(en[app] ?? 0)));
      await db.prepare(`INSERT INTO campaigns (id, name, headline, theme, percent, starts_at, ends_at, enabled, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET name = excluded.name, headline = excluded.headline, theme = excluded.theme, percent = excluded.percent,
        starts_at = excluded.starts_at, ends_at = excluded.ends_at, enabled = excluded.enabled, updated_at = excluded.updated_at`)
        .bind(c.id, c.name.slice(0, 40), c.headline.slice(0, 120), c.theme, pct, c.starts_at, c.ends_at, c.enabled && pct > 0 ? 1 : 0, Date.now()).run();
      out[app] = (await safe(db.prepare('SELECT id, percent, starts_at, ends_at, enabled FROM campaigns WHERE id = ?').bind(c.id).all()))?.[0] ?? null;
    }
    return out;
  }

  /** Borra una campaña que nunca llegó a empezar. Las que ya han estado en marcha se quedan: cuentan para el precio más bajo de 30 días. */
  async borraCampana(id: string) {
    if (!okId(id)) throw new Error('campaña no válida');
    for (const app of CAMPANA_APPS) await this.env[DB_DE[app]].prepare('DELETE FROM campaigns WHERE id = ? AND starts_at > ?').bind(id, Date.now()).run();
  }

  /** Lo que tiene cada aplicación ahora mismo, para comprobar que coincide con el panel. */
  async campanas() {
    const out: Record<string, Rows | null> = {};
    for (const app of CAMPANA_APPS) out[app] = await safe(this.env[DB_DE[app]].prepare('SELECT id, percent, starts_at, ends_at, enabled FROM campaigns ORDER BY starts_at DESC LIMIT 50').all());
    return out;
  }

  async resumen(n: number) {
    const from = day(days(n) - 1), ms = Date.parse(`${from}T00:00:00+01:00`);
    const [directos, gym, altas, growth, ads] = await Promise.all([
      safe(this.env.DIRECTOS.prepare('SELECT day AS dia, SUM(views) AS n, SUM(visits) AS visitas FROM page_views_daily WHERE day >= ? GROUP BY 1 ORDER BY 1').bind(from).all()),
      safe(this.env.GYM.prepare("SELECT date(ts / 1000, 'unixepoch') AS dia, COUNT(*) AS n FROM events WHERE type = 'visit' AND ts >= ? GROUP BY 1 ORDER BY 1").bind(ms).all()),
      safe(this.env.GYM.prepare("SELECT COUNT(*) AS n FROM events WHERE type = 'signup' AND ts >= ?").bind(ms).all()),
      safe(this.env.GROWTH.prepare("SELECT substr(created_at, 1, 10) AS dia, COUNT(*) AS n FROM product_events WHERE event = 'audit_started' AND created_at >= ? GROUP BY 1 ORDER BY 1").bind(from).all()),
      this.anuncios(from, ms),
    ]);
    return { anuncios: ads, directos, gym, gymAltas: altas?.[0]?.n ?? null, growth };
  }

  /**
   * Lo que trae cada anuncio de pago, por su nombre (?utm_source=anuncio-…). Directos guarda el origen del registro. Growth no:
   * se unen la visita y el registro del mismo día por el código de visitante, que cambia cada día y no identifica a nadie.
   */
  private async anuncios(from: string, ms: number) {
    const [directos, growth] = await Promise.all([
      safe(this.env.DIRECTOS.prepare("SELECT signup_source AS anuncio, COUNT(*) AS registros, SUM(CASE WHEN subscription_status = 'active' THEN 1 ELSE 0 END) AS pagan FROM organizations WHERE signup_source LIKE 'anuncio%' AND created_at >= ? GROUP BY 1 ORDER BY 2 DESC").bind(ms).all()),
      safe(this.env.GROWTH.prepare(`WITH a AS (SELECT 'anuncio-' || json_extract(props_json, '$.ad') AS anuncio, visitor_hash AS v FROM product_events WHERE event = 'ad_referral' AND created_at >= ?)
        SELECT anuncio, COUNT(*) AS visitas,
          (SELECT COUNT(*) FROM product_events e WHERE e.event = 'audit_started' AND e.visitor_hash IN (SELECT v FROM a b WHERE b.anuncio = a.anuncio AND v IS NOT NULL)) AS auditorias,
          (SELECT COUNT(*) FROM product_events e WHERE e.event = 'signup' AND e.visitor_hash IN (SELECT v FROM a b WHERE b.anuncio = a.anuncio AND v IS NOT NULL)) AS registros
        FROM a GROUP BY 1 ORDER BY 2 DESC`).bind(from).all()),
    ]);
    return { directos, growth };
  }

  /** Usuarios, planes, dinero y avisos de cada aplicación en el periodo. */
  async aplicaciones(n: number) {
    const from = day(days(n) - 1), ms = Date.parse(`${from}T00:00:00+01:00`), now = Date.now(), month = now - 30 * 864e5, week = now - 7 * 864e5;
    const iso = (t: number) => new Date(t).toISOString();
    const [directos, growth, gym] = await Promise.all([this.directos(ms, now, month), this.growth(iso(ms), iso(now), iso(month)), this.gym(ms, month, week)]);
    return { desde: from, leido: iso(now), directos, growth, gym };
  }

  private async directos(ms: number, now: number, month: number): Promise<Ficha> {
    const d = this.env.DIRECTOS, q = (sql: string, ...v: unknown[]) => safe(d.prepare(sql).bind(...v).all());
    const [u, altas, act, bloq, planes, pago, cobro, imp, bajas, prueba, avisos, pend, vivos, altasDia] = await Promise.all([
      q('SELECT COUNT(*) AS n FROM users'),
      q('SELECT COUNT(*) AS n FROM users WHERE created_at >= ?', ms),
      q('SELECT COUNT(*) AS n FROM users WHERE last_login_at >= ?', month),
      q('SELECT COUNT(*) AS n FROM users WHERE disabled_at IS NOT NULL'),
      q('SELECT plan, COUNT(*) AS n FROM organizations WHERE suspended_at IS NULL GROUP BY 1 ORDER BY 2 DESC'),
      q("SELECT COUNT(*) AS n, SUM(CASE WHEN subscription_status = 'active' THEN mrr_cents ELSE 0 END) AS mrr FROM organizations WHERE subscription_status IN ('active', 'trialing', 'past_due')"),
      q('SELECT SUM(amount_paid) AS n FROM invoices WHERE paid_at >= ?', ms),
      q("SELECT COUNT(*) AS n FROM organizations WHERE subscription_status = 'past_due'"),
      q('SELECT COUNT(*) AS n FROM organizations WHERE cancel_at > ?', now),
      q('SELECT COUNT(*) AS n FROM organizations WHERE trial_ends_at > ?', now),
      q('SELECT COUNT(*) AS n FROM owner_alerts WHERE seen_at IS NULL'),
      q("SELECT COUNT(*) AS n FROM plan_requests WHERE status = 'pending'"),
      q("SELECT COUNT(*) AS n FROM streams WHERE deleted_at IS NULL AND desired_state = 'running'"),
      q("SELECT date(created_at / 1000, 'unixepoch') AS dia, COUNT(*) AS n FROM users WHERE created_at >= ? GROUP BY 1 ORDER BY 1", ms),
    ]);
    return {
      usuarios: num(u), altas: num(altas), activos: num(act), bloqueados: num(bloq), planes, dePago: num(pago), mensualCents: num(pago, 'mrr') ?? (pago ? 0 : null), mensualEstimado: false,
      cobradoCents: num(cobro) ?? (cobro ? 0 : null), impagos: num(imp), bajas: num(bajas), enPrueba: num(prueba), aMano: null, avisos: num(avisos), pendientes: num(pend),
      uso: [{ nombre: 'canales emitiendo ahora', n: num(vivos) }], altasDia,
    };
  }

  private async growth(from: string, now: string, month: string): Promise<Ficha> {
    const d = this.env.GROWTH, q = (sql: string, ...v: unknown[]) => safe(d.prepare(sql).bind(...v).all());
    const paid = "s.provider = 'stripe' AND s.status IN ('active', 'trialing', 'past_due')";
    const [u, altas, act, bloq, planes, pago, imp, bajas, prueba, mano, audit, altasDia] = await Promise.all([
      q('SELECT COUNT(*) AS n FROM users'),
      q('SELECT COUNT(*) AS n FROM users WHERE created_at >= ?', from),
      q('SELECT COUNT(DISTINCT user_id) AS n FROM sessions WHERE last_seen_at >= ?', month),
      q('SELECT COUNT(*) AS n FROM users WHERE locked_until > ?', now),
      q('SELECT plan_code AS plan, COUNT(*) AS n FROM organizations WHERE deleted_at IS NULL AND status = \'active\' GROUP BY 1 ORDER BY 2 DESC'),
      // Growth no guarda las facturas: lo mensual se calcula con el precio de cada plan activo
      q(`SELECT COUNT(*) AS n, SUM(CASE WHEN s.status = 'active' THEN CASE WHEN s.billing_interval = 'year' THEN p.price_eur_year * 100.0 / 12 ELSE p.price_eur_month * 100 END ELSE 0 END) AS mrr FROM subscriptions s JOIN plans p ON p.code = s.plan_code WHERE ${paid}`),
      q("SELECT COUNT(*) AS n FROM subscriptions s WHERE s.provider = 'stripe' AND s.status = 'past_due'"),
      q("SELECT COUNT(*) AS n FROM subscriptions s WHERE s.provider = 'stripe' AND s.status = 'active' AND s.cancel_at_period_end = 1"),
      q("SELECT COUNT(*) AS n FROM subscriptions s WHERE s.provider = 'stripe' AND s.status = 'trialing'"),
      q("SELECT COUNT(*) AS n FROM subscriptions s JOIN organizations o ON o.id = s.organization_id WHERE s.provider = 'internal' AND s.status = 'active' AND s.plan_code <> 'free' AND o.deleted_at IS NULL"),
      q("SELECT COUNT(*) AS n FROM product_events WHERE event = 'audit_started' AND created_at >= ?", from),
      q('SELECT substr(created_at, 1, 10) AS dia, COUNT(*) AS n FROM users WHERE created_at >= ? GROUP BY 1 ORDER BY 1', from),
    ]);
    return {
      usuarios: num(u), altas: num(altas), activos: num(act), bloqueados: num(bloq), planes, dePago: num(pago), mensualCents: pago ? Math.round(num(pago, 'mrr') ?? 0) : null, mensualEstimado: true,
      cobradoCents: null, impagos: num(imp), bajas: num(bajas), enPrueba: num(prueba), aMano: num(mano), avisos: null, pendientes: null,
      uso: [{ nombre: 'auditorías empezadas', n: num(audit) }], altasDia,
    };
  }

  private async gym(ms: number, month: number, week: number): Promise<Ficha> {
    const d = this.env.GYM, q = (sql: string, ...v: unknown[]) => safe(d.prepare(sql).bind(...v).all());
    const [u, altas, act, sem, bloq, pago, cobro, inc, msg, entrenos, altasDia] = await Promise.all([
      q('SELECT COUNT(*) AS n FROM users'),
      q('SELECT COUNT(*) AS n FROM users WHERE created_at >= ?', ms),
      q('SELECT COUNT(*) AS n FROM users WHERE last_active_at >= ?', month),
      q('SELECT COUNT(*) AS n FROM users WHERE last_active_at >= ?', week),
      q('SELECT COUNT(*) AS n FROM users WHERE blocked = 1'),
      q("SELECT COUNT(*) AS n FROM subscriptions WHERE status = 'active'"),
      q("SELECT SUM(amount_cents) AS n FROM payments WHERE status IN ('paid', 'succeeded') AND ts >= ?", ms),
      q("SELECT COUNT(*) AS n FROM incidents WHERE status = 'nuevo'"),
      q("SELECT COUNT(*) AS n FROM contact_messages WHERE status = 'nuevo'"),
      q('SELECT COUNT(*) AS n FROM workouts WHERE updated_at >= ?', ms),
      q("SELECT date(created_at / 1000, 'unixepoch') AS dia, COUNT(*) AS n FROM users WHERE created_at >= ? GROUP BY 1 ORDER BY 1", ms),
    ]);
    return {
      usuarios: num(u), altas: num(altas), activos: num(act), bloqueados: num(bloq), planes: null, dePago: num(pago), mensualCents: null, mensualEstimado: false,
      cobradoCents: num(cobro) ?? (cobro ? 0 : null), impagos: null, bajas: null, enPrueba: null, aMano: null, avisos: num(inc), pendientes: num(msg),
      uso: [{ nombre: 'activos esta semana', n: num(sem) }, { nombre: 'entrenos guardados', n: num(entrenos) }], altasDia,
    };
  }
}
