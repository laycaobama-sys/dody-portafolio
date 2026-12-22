/**
 * Documentos del negocio en el panel: clientes, presupuestos, facturas, recibos y contratos.
 * El servidor pone los números, comprueba que no falte nada y cierra las facturas. Nunca confía en las cuentas del navegador.
 */
import { z } from 'zod';
import type { Env } from './index';
import { notify } from './aviso';
import { falta, ibanBien, MARCAS, regla, resumen, TIPOS, type Campos, type Datos, type Tipo } from '../src/negocio/cuentas';
import { AJUSTES, CASILLAS, CLIENTE } from '../src/negocio/casillas';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' } });
const hoy = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
const ahora = () => new Date().toISOString();

const id = z.uuid(), ids = z.array(id).min(1).max(200), rev = z.number().int().min(0).max(1e6);
/** Solo se aceptan casillas que existen. Lo vacío no se guarda. */
const campos = (validas: readonly string[], max = 60) => z.record(z.string(), z.string().max(6000)).refine((v) => Object.keys(v).length <= max && Object.keys(v).every((k) => validas.includes(k))).transform((v) => Object.fromEntries(Object.entries(v).filter(([, x]) => x !== '')));
/** El segundo sello y su fecha, si la lleva: «pagado:2026-12-22». */
const marca = z.string().regex(new RegExp(`^(|(${Object.keys(MARCAS).join('|')})(:20\\d\\d-\\d\\d-\\d\\d)?)$`));
const TodosLosTipos = z.enum(Object.keys(TIPOS) as [Tipo, ...Tipo[]]);
const DatosZ = z.object({ v: campos(CASILLAS, 90), lineas: z.array(z.object({ c: z.string().max(600), q: z.string().max(12), p: z.string().max(20) })).max(60) });
const Orden = z.discriminatedUnion('accion', [
  z.object({ accion: z.literal('guardar'), id, rev, tipo: TodosLosTipos, datos: DatosZ, sello: z.boolean(), marca: marca.default(''), origen: id.nullable().default(null) }),
  z.object({ accion: z.literal('terminar'), id, rev }),
  z.object({ accion: z.literal('estado'), id, estado: z.enum(['hecho', 'aceptado', 'rechazado', 'cobrada', 'firmado']) }),
  z.object({ accion: z.literal('sello'), id, sello: z.boolean(), marca: marca.default('') }),
  z.object({ accion: z.literal('borrar'), ids }),
  z.object({ accion: z.literal('restaurar'), ids }),
  z.object({ accion: z.literal('eliminar'), ids }),
  z.object({ accion: z.literal('cliente'), id: id.optional(), datos: campos(CLIENTE) }),
  z.object({ accion: z.literal('borrar-cliente'), ids }),
  z.object({ accion: z.literal('ajustes'), datos: campos(AJUSTES) }),
  z.object({ accion: z.literal('serie'), letra: z.enum(['P', 'F', 'R', 'C', 'S']), ultimo: z.number().int().min(0).max(99999) }),
]);

const ESTADOS: Partial<Record<Tipo, string[]>> = { presupuesto: ['hecho', 'aceptado', 'rechazado'], factura: ['hecho', 'cobrada'], rectificativa: ['hecho'], recibo: ['hecho'], solicitud: ['hecho', 'cobrada'] };
const COLUMNAS = 'id, tipo, numero, estado, cuando, origen, nombre, titulo, fecha, vence, importe, sello, marca, borrado, rev, creado, cambiado, json_extract(datos, \'$.v.fac_num\') AS fac_num';
interface Fila { id: string; tipo: Tipo; numero: string | null; estado: string; sello: number; marca: string; borrado: string | null; datos: string; rev: number }

const leerAjustes = async (env: Env): Promise<Campos> => JSON.parse((await env.DB.prepare("SELECT valor FROM ajustes WHERE clave = 'yo'").first<{ valor: string }>())?.valor ?? '{}') as Campos;
const leer = (env: Env, doc: string) => env.DB.prepare('SELECT id, tipo, numero, estado, sello, marca, borrado, datos, rev FROM documentos WHERE id = ?').bind(doc).first<Fila>();
/** Solo lo tuyo y lo que cambia las cuentas se copia dentro de una factura al terminarla. */
const mios = (yo: Campos) => Object.fromEntries(Object.entries(yo).filter(([k]) => k.startsWith('yo_')));

async function lista(env: Env, url: URL): Promise<Response> {
  const uno = url.searchParams.get('id'), q = (s: string) => env.DB.prepare(s);
  if (uno) {
    const d = id.safeParse(uno).success ? await leer(env, uno) : null;
    return d ? json({ ...d, sello: !!d.sello, datos: JSON.parse(d.datos) }) : json({ error: 'no está' }, 404);
  }
  const copia = url.searchParams.has('copia');
  const r = await env.DB.batch([q(`SELECT ${COLUMNAS}${copia ? ', datos' : ''} FROM documentos ORDER BY creado DESC LIMIT 5000`), q('SELECT id, datos FROM clientes ORDER BY nombre COLLATE NOCASE LIMIT 5000'), q('SELECT serie, n FROM series')]);
  const filas = (i: number) => r[i]?.results ?? [], abre = (x: Record<string, unknown>) => ({ ...x, ...('datos' in x ? { datos: JSON.parse(String(x.datos)) } : {}) });
  return json({ hoy: hoy(), yo: await leerAjustes(env), documentos: filas(0).map((x) => ({ ...abre(x), sello: !!x.sello })), clientes: filas(1).map(abre), series: Object.fromEntries(filas(2).map((x) => [x.serie, x.n])) });
}

async function guardar(env: Env, o: Extract<z.infer<typeof Orden>, { accion: 'guardar' }>): Promise<Response> {
  const antes = o.rev ? await leer(env, o.id) : null;
  if (o.rev && (!antes || antes.rev !== o.rev || antes.tipo !== o.tipo)) return json({ error: 'cambiado' }, 409);
  if (antes?.borrado) return json({ error: 'papelera' }, 409);
  const r = regla(o.tipo);
  if (antes?.numero && r.fija) return json({ error: 'terminado' }, 409);
  // El número lo pone el servidor: si el documento ya lo tiene, no se puede cambiar escribiéndolo
  if (r.num) { if (antes?.numero) o.datos.v[r.num] = antes.numero; else delete o.datos.v[r.num]; }
  const m = resumen(o.tipo, o.datos, await leerAjustes(env)), t = ahora(), datos = JSON.stringify(o.datos);
  const fila = await (o.rev
    ? env.DB.prepare('UPDATE documentos SET nombre = ?, titulo = ?, fecha = ?, vence = ?, importe = ?, sello = ?, marca = ?, datos = ?, cambiado = ?, rev = rev + 1 WHERE id = ? AND rev = ? RETURNING rev').bind(m.nombre, m.titulo, m.fecha, m.vence, m.importe, +o.sello, o.marca, datos, t, o.id, o.rev)
    : env.DB.prepare('INSERT INTO documentos (id, tipo, origen, nombre, titulo, fecha, vence, importe, sello, marca, datos, creado, cambiado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING rev').bind(o.id, o.tipo, o.origen, m.nombre, m.titulo, m.fecha, m.vence, m.importe, +o.sello, o.marca, datos, t, t)).first<{ rev: number }>();
  return fila ? json({ rev: fila.rev }) : json({ error: 'cambiado' }, 409);
}

/** Pone el siguiente número y, si es una factura, la cierra. Todo o nada: dos pulsaciones seguidas no gastan dos números. */
async function terminar(env: Env, doc: string, version: number): Promise<Response> {
  const d = await leer(env, doc);
  if (!d || d.rev !== version || d.numero || d.borrado) return json({ error: 'cambiado' }, 409);
  const r = regla(d.tipo);
  if (!r.serie || !r.num) return json({ error: 'sin número' }, 400);
  const yo = await leerAjustes(env), datos = JSON.parse(d.datos) as Datos;
  if (r.fija) datos.v = { ...datos.v, ...mios(yo) };
  const f = falta(d.tipo, datos, yo);
  if (f.length) return json({ error: 'falta', falta: f }, 400);
  const fecha = datos.v[r.fecha] ?? '';
  if (!/^20\d\d-\d\d-\d\d$/.test(fecha)) return json({ error: 'falta', falta: [[r.fecha, 'la fecha']] }, 400);
  if (r.fija) {
    const ult = (await env.DB.prepare('SELECT MAX(fecha) AS f FROM documentos WHERE tipo = ? AND numero IS NOT NULL').bind(d.tipo).first<{ f: string | null }>())?.f;
    if (fecha > hoy() || (ult && fecha < ult)) return json({ error: 'fecha', desde: ult ?? null, hasta: hoy() }, 400);
  }
  const serie = `${r.serie}${fecha.slice(0, 4)}`, m = resumen(d.tipo, datos, yo);
  const R = await env.DB.batch([
    env.DB.prepare('INSERT INTO series (serie, n) SELECT ?, 1 WHERE EXISTS (SELECT 1 FROM documentos WHERE id = ? AND rev = ? AND numero IS NULL) ON CONFLICT (serie) DO UPDATE SET n = n + 1').bind(serie, doc, version),
    env.DB.prepare(`UPDATE documentos SET numero = (SELECT serie || '-' || printf('%03d', n) FROM series WHERE serie = ?), datos = json_set(?, ?, (SELECT serie || '-' || printf('%03d', n) FROM series WHERE serie = ?)), estado = 'hecho', nombre = ?, titulo = ?, fecha = ?, vence = ?, importe = ?, cambiado = ?, rev = rev + 1 WHERE id = ? AND rev = ? AND numero IS NULL RETURNING numero, rev`)
      .bind(serie, JSON.stringify(datos), `$.v.${r.num}`, serie, m.nombre, m.titulo, m.fecha, m.vence, m.importe, ahora(), doc, version),
  ]);
  const x = R[1]?.results?.[0];
  return x ? json({ numero: x.numero, rev: x.rev }) : json({ error: 'cambiado' }, 409);
}

/**
 * Elimina de verdad lo que ya está en la papelera. De las facturas terminadas solo deja eliminar la última de su serie,
 * si no está cobrada ni tiene documentos detrás; entonces su número vuelve a quedar libre. La base de datos lo comprueba también.
 */
async function eliminar(env: Env, lista: string[]): Promise<Response> {
  const docs = (await Promise.all([...new Set(lista)].map((x) => leer(env, x)))).filter((x) => x?.borrado).map((x) => x!);
  // De la más nueva a la más antigua, para poder eliminar varias de prueba a la vez
  docs.sort((a, b) => (b.numero ?? '').localeCompare(a.numero ?? '', 'es', { numeric: true }));
  const no: string[] = [];
  let n = 0;
  for (const d of docs) {
    const [serie = '', num = '0'] = d.numero?.split('-') ?? [];
    try {
      const R = await env.DB.batch([
        env.DB.prepare('DELETE FROM documentos WHERE id = ? AND borrado IS NOT NULL RETURNING id').bind(d.id),
        env.DB.prepare('UPDATE series SET n = n - 1 WHERE serie = ? AND n = ? AND NOT EXISTS (SELECT 1 FROM documentos WHERE numero = ? OR id = ?)').bind(serie, Number(num), d.numero, d.id),
        env.DB.prepare('INSERT INTO registro (cuando, que, detalle) SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM documentos WHERE id = ?)').bind(ahora(), 'documento eliminado', JSON.stringify({ tipo: d.tipo, numero: d.numero }), d.id),
      ]);
      n += R[0]?.results?.length ?? 0;
    } catch (x) { if (!/factura terminada/.test(String(x))) throw x; no.push(d.numero ?? d.id); }
  }
  return json({ ok: true, n, no });
}

async function cliente(env: Env, cual: string | undefined, datos: Campos): Promise<Response> {
  const nombre = (datos.cli_nombre ?? '').trim(), nif = (datos.cli_nif ?? '').toUpperCase().replace(/[\s.-]/g, '');
  if (!nombre) return json({ error: 'nombre' }, 400);
  // Sin decir cuál es, se busca por NIF y después por nombre: así no salen clientes repetidos
  const ya = cual ? { id: cual } : await env.DB.prepare("SELECT id FROM clientes WHERE (nif = ?1 AND nif <> '') OR (nombre = ?2 COLLATE NOCASE AND (nif = '' OR ?1 = '')) ORDER BY nif = ?1 DESC LIMIT 1").bind(nif, nombre).first<{ id: string }>();
  const clave = ya?.id ?? crypto.randomUUID();
  await env.DB.prepare('INSERT INTO clientes (id, nombre, nif, datos, cambiado) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET nombre = excluded.nombre, nif = excluded.nif, datos = excluded.datos, cambiado = excluded.cambiado').bind(clave, nombre, nif, JSON.stringify(datos), ahora()).run();
  return json({ id: clave });
}

async function ajustes(env: Env, datos: Campos): Promise<Response> {
  if (datos.yo_iban && !ibanBien(datos.yo_iban)) return json({ error: 'iban' }, 400);
  const antes = await leerAjustes(env);
  await env.DB.prepare("INSERT INTO ajustes (clave, valor, cambiado) VALUES ('yo', ?, ?) ON CONFLICT (clave) DO UPDATE SET valor = excluded.valor, cambiado = excluded.cambiado").bind(JSON.stringify(datos), ahora()).run();
  const limpio = (x = '') => x.replace(/\s/g, '');
  if (limpio(antes.yo_iban) !== limpio(datos.yo_iban)) await notify(env, 'Ha cambiado la cuenta bancaria de tus facturas', [datos.yo_iban ? `Desde ahora, tus facturas nuevas piden el pago en una cuenta que termina en ${limpio(datos.yo_iban).slice(-4)}.` : 'Se ha quitado la cuenta bancaria de tus facturas.', 'Si has sido tú, no tienes que hacer nada. Si no, entra en el panel, corrígela en «Mis datos» y cambia tu clave.']);
  return json({ ok: true });
}

export async function negocio(req: Request, env: Env, url: URL): Promise<Response> {
  if (req.method === 'GET') return lista(env, url);
  if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return json({ error: 'no' }, 403);
  const crudo = await req.text();
  if (crudo.length > 80_000) return json({ error: 'grande' }, 413);
  let cuerpo: unknown;
  try { cuerpo = JSON.parse(crudo); } catch { return json({ error: 'no se entiende' }, 400); }
  const p = Orden.safeParse(cuerpo);
  if (!p.success) return json({ error: 'no se entiende' }, 400);
  const o = p.data, q = (s: string, ...v: unknown[]) => env.DB.prepare(s).bind(...v);
  switch (o.accion) {
    case 'guardar': return guardar(env, o);
    case 'terminar': return terminar(env, o.id, o.rev);
    case 'cliente': return cliente(env, o.id, o.datos);
    case 'ajustes': return ajustes(env, o.datos);
    case 'borrar-cliente': await env.DB.batch(o.ids.map((x) => q('DELETE FROM clientes WHERE id = ?', x))); return json({ ok: true });
    case 'sello': await q('UPDATE documentos SET sello = ?, marca = ? WHERE id = ? AND borrado IS NULL', +o.sello, o.marca, o.id).run(); return json({ ok: true });
    // A la papelera va cualquiera, también una factura terminada: conserva su número y se puede recuperar
    case 'borrar': await env.DB.batch(o.ids.map((x) => q('UPDATE documentos SET borrado = ? WHERE id = ? AND borrado IS NULL', ahora(), x))); return json({ ok: true });
    case 'restaurar': await env.DB.batch(o.ids.map((x) => q('UPDATE documentos SET borrado = NULL WHERE id = ?', x))); return json({ ok: true });
    case 'eliminar': return eliminar(env, o.ids);
    case 'estado': {
      const d = await leer(env, o.id);
      if (!d || d.borrado || !(ESTADOS[d.tipo] ?? ['hecho', 'firmado']).includes(o.estado) || (regla(d.tipo).serie && !d.numero)) return json({ error: 'no' }, 400);
      await q('UPDATE documentos SET estado = ?, cuando = ?, cambiado = ? WHERE id = ?', o.estado, hoy(), ahora(), o.id).run();
      return json({ ok: true });
    }
    case 'serie': {
      // Solo antes de la primera de ese año: después, cambiarlo dejaría un salto
      const serie = `${o.letra}${hoy().slice(0, 4)}`;
      if (await q("SELECT 1 AS x FROM documentos WHERE numero LIKE ? || '-%' LIMIT 1", serie).first()) return json({ error: 'empezada' }, 409);
      await q('INSERT INTO series (serie, n) VALUES (?, ?) ON CONFLICT (serie) DO UPDATE SET n = excluded.n', serie, o.ultimo).run();
      return json({ ok: true });
    }
  }
}
