import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import worker from '../worker/index';
import { calcula, centimos, falta, ibanBien, limite, modoIva, MOTIVOS, nifBien, resumen, TIPOS, type Campos, type Datos, type Tipo } from '../src/negocio/cuentas';
import { hoja, mensajes } from '../src/negocio/hojas';
import { DOCS } from '../src/negocio/textos';
import { sello } from '../src/negocio/sello';

const IBAN = 'ES91 2100 0418 4502 0005 1332'; // ejemplo público, no es de nadie
const YO: Campos = { yo_nombre: 'Persona de Prueba', yo_marca: 'Marca', yo_nif: '00000000T', yo_domicilio: 'Calle de Prueba, 1, 28000 Madrid', yo_email: 'a@ejemplo.es', yo_tel: '600000000', yo_iban: IBAN };
const CLI: Campos = { cli_tipo: 'empresa', cli_nombre: 'Empresa de Ejemplo, S. L.', cli_nif: 'B00000000', cli_domicilio: 'Calle Inventada, 2, 28000 Madrid' };
const datos = (v: Campos = {}, lineas = [{ c: 'Página web', q: '1', p: '1.000' }]): Datos => ({ v: { ...CLI, titulo: 'Página web', ...v }, lineas });
const hoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date()), ANO = hoy.slice(0, 4);

describe('cuentas de los documentos', () => {
  it('entiende los precios como se escriben en España', () => expect(['1.000', '1000,5', '1.234,56 €', '12.5', '', 'nada'].map(centimos)).toEqual([100000, 100050, 123456, 1250, null, null]));
  it('pone y quita el IVA, y la retención solo a empresas', () => {
    const t = (v: Campos) => { const { base, iva, ret, pagar } = calcula(datos(v)).tot; return [base, iva, ret, pagar]; };
    expect(t({ ret: '15' })).toEqual([100000, 21000, 15000, 106000]);
    expect(t({ ret: '15', cli_tipo: 'particular' })).toEqual([100000, 21000, 0, 121000]);
    expect(t({ iva_modo: 'sin' })).toEqual([100000, 0, 0, 100000]);
    expect(t({ iva_tipo: '10', dto: '10' })).toEqual([90000, 9000, 0, 99000]);
    expect(modoIva({ cli_tipo: 'ue' })).toEqual({ con: false, motivo: 'ue' });
    expect(modoIva({ cli_tipo: 'ue', iva_modo: 'con' })).toEqual({ con: true, motivo: '' });
  });
  it('los pagos de un presupuesto suman siempre lo mismo que el presupuesto', () => {
    for (let c = 1; c < 400_000; c += 1237) for (const plan of ['50-50', '40-30-30', '100']) for (const ret of ['0', '15']) {
      const k = calcula(datos({ plan, ret }, [{ c: 'x', q: '1', p: (c / 100).toFixed(2).replace('.', ',') }]));
      for (const q of ['base', 'iva', 'total', 'ret', 'pagar'] as const) expect(k.tramos.reduce((a, x) => a + x[q], 0)).toBe(k.tot[q]);
    }
  }, 30_000);
  it('comprueba NIF y cuentas', () => {
    expect(['00000000T', 'X0000000T', 'B00000000', 'ES B00000000', '00000000A', 'hola'].map(nifBien)).toEqual([true, true, true, true, false, false]);
    expect([IBAN, 'ES91 2100 0418 4502 0005 1333', 'ES91'].map(ibanBien)).toEqual([true, false, false]);
  });
  it('una factura sin IVA exige el motivo y lo escribe', () => {
    const d = datos({ iva_modo: 'sin', fac_fecha: hoy });
    expect(falta('factura', d, YO).map((x) => x[0])).toEqual(['iva_motivo']);
    expect(falta('factura', datos({ iva_modo: 'sin', iva_motivo: 'aparte' }), YO).map((x) => x[0])).toEqual(['iva_motivo']);
    for (const [k, m] of Object.entries(MOTIVOS)) { if (!m.factura || !m.mencion) continue; const s = datos({ iva_modo: 'sin', iva_motivo: k }); expect(falta('factura', s, YO)).toEqual([]); expect(hoja('factura', s, YO, { numero: 'F' })).toContain('class="mencion"'); }
    expect(hoja('factura', datos(), YO, { numero: 'F' })).not.toContain('class="mencion"');
  });
});

describe('hojas', () => {
  const todo = Object.keys(TIPOS) as Tipo[];
  it('todas las plantillas se dibujan, llevan logotipo y no dejan restos', () => {
    for (const t of todo) for (const tipo of ['empresa', 'particular', '']) {
      const h = hoja(t, { v: { cli_tipo: tipo }, lineas: [] }, {}, { sello: true });
      expect(h, t).toContain('/media/marca-documentos.webp');
      expect(h, t).not.toMatch(/\{\{|::|undefined|NaN|\*\*/);
      for (const m of mensajes(t, datos(), YO, 'F2026-001')) expect(m.texto, m.n).not.toMatch(/\{\{|undefined|\*\*/);
    }
    expect(todo.sort()).toEqual(DOCS.map((x) => x.id).sort());
  });
  it('el sello se pone y se quita', () => {
    for (const t of ['presupuesto', 'factura', 'rectificativa', 'recibo', 'contrato-proyecto', 'contrato-marco', 'contrato-mantenimiento'] as const) {
      expect(hoja(t, datos(), YO, { sello: true, numero: 'X' }), t).toContain('class="sello"');
      expect(hoja(t, datos(), YO, { sello: false, numero: 'X' }), t).not.toContain('class="sello"');
    }
    expect(sello('00000000T', 'PAGADO')).toMatch(/NIF 00000000T[\s\S]*PAGADO/);
  });
  it('lo que se escribe nunca se ejecuta', () => {
    const malo = '<img src=x onerror=alert(1)>"';
    for (const t of todo) expect(hoja(t, { v: Object.fromEntries([...Object.keys(CLI), 'titulo', 'alcance', 'excluye', 'terceros', 'cli_contacto', 'cli_email', 'plazo', 'iva_texto', 'rec_motivo', 'cam_texto', 'dto', 'fac_pago', 'yo_nif'].map((k) => [k, malo])), lineas: [{ c: malo, q: '1', p: '1' }] }, {}, { sello: true, numero: malo }), t).not.toMatch(/<img src=x|onerror=alert\(1\)>"/);
  });
  it('un documento terminado no enseña huecos de datos opcionales', () => {
    const d = datos({ cli_nif: '', cli_domicilio: '', pre_num: 'P2026-001', pre_fecha: hoy, pre_dias: '30', plazo: '4 semanas', rondas: '2', garantia: '30', fac_que: 'libre', cob_f: hoy, cob_forma: 'Bizum' });
    expect(hoja('presupuesto', d, YO, { numero: 'P2026-001' })).not.toContain('class="hueco"');
    expect(hoja('recibo', d, YO, { numero: 'C2026-001' })).not.toContain('class="hueco"');
  });
});

describe('cobrar a plazos y sin estar de alta', () => {
  it('todo vence dentro del plazo y nunca después del último día del mes', () => {
    expect([['2026-12-22', 7], ['2026-12-22', 30], ['2026-12-31', 7], ['2027-02-10', 60], ['2028-02-10', 60], ['', 7]].map(([a, b]) => limite(a as string, b as number))).toEqual(['2026-12-29', '2026-12-31', '2026-12-31', '2027-02-28', '2028-02-29', '']);
    expect(resumen('solicitud', datos({ fac_fecha: '2026-12-22', fac_dias: '30' })).vence).toBe('2026-12-31');
  });
  it('sin el alta en Hacienda no se termina una factura, pero sí un recibo o una solicitud', () => {
    const yo = { ...YO, alta: 'no' };
    expect(falta('factura', datos(), yo).map((x) => x[0])).toEqual(['yo_alta']);
    expect(falta('factura', datos(), { ...YO, alta: 'si' })).toEqual([]);
    for (const t of ['recibo', 'solicitud'] as const) expect(falta(t, datos({ iva_modo: 'sin', cli_nif: '' }), yo), t).toEqual([]);
  });
  it('la solicitud dice que no es una factura y no habla de IVA ni de retención', () => {
    const h = hoja('solicitud', datos({ iva_modo: 'sin', ret: '15', fac_fecha: '2026-12-22', fac_dias: '30', fac_pago: 'Como siempre' }), YO, { numero: 'S2026-001' });
    expect(h).toContain('no es una factura'); expect(h).toContain('1.000,00 €'); expect(h).toContain('31 de diciembre de 2026');
    expect(h).not.toMatch(/IVA|IRPF|class="hueco"/);
  });
  it('un recibo puede decir el mes sin inventar el día', () => {
    const h = hoja('recibo', datos({ iva_modo: 'sin', cob_f: '2026-12-22', cob_texto: 'noviembre de 2026', cob_nota: 'Quedan dos pagos.' }), YO, { numero: 'C2026-001', marca: 'pagado' });
    expect(h).toMatch(/Fecha del pago<\/th><td>noviembre de 2026/); expect(h).toMatch(/Fecha del recibo<\/th><td>22 de diciembre de 2026/); expect(h).toContain('Quedan dos pagos.');
    expect(h).not.toContain('22/12/2026'); expect(h).not.toContain('class="hueco"');
  });
  it('la permanencia y el recargo son solo para empresas', () => {
    const v = { mes_imp: '60', mes_desde: '2026-11-01', con_fecha: '2026-12-22' }, e = hoja('contrato-mantenimiento', datos(v), YO, {}), p = hoja('contrato-mantenimiento', datos({ ...v, cli_tipo: 'particular' }), YO, {});
    expect(e).toContain('permanencia de doce meses'); expect(e).toContain('31 de octubre de 2027'); expect(e).toContain('recargo fijo de 50 €');
    expect(p).toContain('no tiene permanencia'); expect(p).not.toMatch(/recargo|permanencia de doce meses/);
    for (const t of ['condiciones', 'politica'] as const) { const h = hoja(t, datos({ cli_tipo: 'particular', hora: '40' }), YO, {}); expect(h, t).not.toMatch(/recargo|permanencia de doce meses|primer pago no se devuelve/); expect(hoja(t, datos({ hora: '40' }), YO, {}), t).toMatch(/recargo fijo de 50 €[\s\S]*|permanencia de doce meses/); }
  });
  it('un contrato sin IVA lo dice y no deja el impuesto a cargo del estudio', () => expect(hoja('acuerdo', datos({ iva_modo: 'sin', iva_motivo: 'aparte' }), YO, {})).toContain('sin IVA (el que corresponda por ley se suma en la factura)'));
  it('una factura en borrador sin IVA enseña que falta elegirlo', () => expect(hoja('factura', datos({ iva_modo: 'sin' }), YO, {})).toContain('Por elegir'));
});

/** D1 de verdad por debajo (SQLite), con las mismas tablas y los mismos cierres que en producción. */
function base() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('worker/esquema.sql', 'utf8'));
  const stmt = (q: string, v: unknown[] = []) => ({ bind: (...x: unknown[]) => stmt(q, x), all: () => ({ results: db.prepare(q).all(...(v as never[])) }), async first() { return db.prepare(q).get(...(v as never[])) ?? null; }, async run() { return { results: db.prepare(q).all(...(v as never[])) }; } });
  return { db, prepare: (q: string) => stmt(q), batch: async (l: ReturnType<typeof stmt>[]) => { db.exec('BEGIN'); try { const r = l.map((x) => x.all()); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}
describe('documentos en el panel', () => {
  const H = 'https://ibraguimovstudio.com', KEY = 'clave-de-prueba-con-mas-de-treinta-y-dos-caracteres', ctx = { waitUntil: () => {} };
  let e: { DB: ReturnType<typeof base>; CORREO: { send: ReturnType<typeof vi.fn> } }, cookie = '';
  const pide = async (cuerpo?: object | string, q = '', h: Record<string, string> = {}) => { const r = await worker.fetch(new Request(`${H}/panel/negocio${q}`, { headers: { Cookie: cookie, Origin: H, ...h }, ...(cuerpo ? { method: 'POST', body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) } : {}) }), e as never, ctx as never); return { s: r.status, ...(await r.json() as Record<string, any>) } as Record<string, any>; }; // oxlint-disable-line no-explicit-any
  const nuevo = async (tipo: Tipo, d: Datos, id = crypto.randomUUID()) => ({ id, ...(await pide({ accion: 'guardar', id, rev: 0, tipo, datos: d, sello: true })) });
  const factura = (v: Campos = {}) => nuevo('factura', datos({ fac_fecha: hoy, fac_dias: '7', ...v }));
  beforeEach(async () => {
    e = { PANEL_CLAVE: KEY, DB: base(), LIMITE: { limit: async () => ({ success: true }) }, AVISO_A: 'yo@ejemplo.es', CORREO: { send: vi.fn(async () => ({})) } } as never;
    cookie = (await worker.fetch(new Request(`${H}/panel/entrar`, { method: 'POST', headers: { Origin: H }, body: KEY }), e as never, ctx as never)).headers.get('Set-Cookie')!.split(';')[0]!;
    await pide({ accion: 'ajustes', datos: YO });
    e.CORREO.send.mockClear();
  });

  it('sin la clave, o desde otra web, no se ve ni se toca nada', async () => {
    const f = await factura();
    for (const q of ['', `?id=${f.id}`, '?copia=1']) expect((await pide(undefined, q, { Cookie: '' })).s).toBe(401);
    expect((await pide({ accion: 'borrar', ids: [f.id] }, '', { Cookie: '' })).s).toBe(401);
    expect((await pide({ accion: 'borrar', ids: [f.id] }, '', { Origin: 'https://otra.es' })).s).toBe(403);
    expect((await pide()).documentos).toHaveLength(1);
  });
  it('numera sin saltos ni repetidos aunque se pulse a la vez', async () => {
    const l = await Promise.all([factura(), factura(), factura()]);
    const r = await Promise.all(l.flatMap((f) => [1, 2].map(() => pide({ accion: 'terminar', id: f.id, rev: 1 }))));
    expect(r.filter((x) => x.s === 200).map((x) => x.numero).sort()).toEqual([1, 2, 3].map((n) => `F${ANO}-00${n}`));
    expect(r.filter((x) => x.s === 409)).toHaveLength(3);
    const p = await nuevo('presupuesto', datos({ pre_fecha: hoy, pre_dias: '30' }));
    expect((await pide({ accion: 'terminar', id: p.id, rev: 1 })).numero).toBe(`P${ANO}-001`);
    expect((await pide()).series).toEqual({ [`F${ANO}`]: 3, [`P${ANO}`]: 1 });
  });
  it('una factura terminada no se cambia ni se borra, ni por el panel ni en la base', async () => {
    const f = await factura(), t = await pide({ accion: 'terminar', id: f.id, rev: 1 });
    expect(t.numero).toBe(`F${ANO}-001`);
    expect((await pide({ accion: 'guardar', id: f.id, rev: t.rev, tipo: 'factura', datos: datos({}, [{ c: 'x', q: '1', p: '1' }]), sello: true })).s).toBe(409);
    expect((await pide({ accion: 'eliminar', ids: [f.id] })).n).toBe(0); // sin pasar antes por la papelera, no
    expect(() => e.DB.db.exec("UPDATE documentos SET importe = 1")).toThrow(/terminada/);
    expect(() => e.DB.db.exec('DELETE FROM documentos')).toThrow(/terminada/);
    // El sello y el cobro sí se pueden cambiar
    expect([(await pide({ accion: 'sello', id: f.id, sello: false, marca: 'recibido:2026-12-22' })).s, (await pide({ accion: 'estado', id: f.id, estado: 'cobrada' })).s]).toEqual([200, 200]);
    const d = await pide(undefined, `?id=${f.id}`);
    expect([d.sello, d.marca, d.estado, d.datos.v.fac_num, d.datos.v.yo_nif]).toEqual([false, 'recibido:2026-12-22', 'cobrada', `F${ANO}-001`, '00000000T']);
    // Cambiar los datos propios no cambia las facturas ya hechas
    await pide({ accion: 'ajustes', datos: { ...YO, yo_domicilio: 'Otra calle' } });
    expect((await pide(undefined, `?id=${f.id}`)).datos.v.yo_domicilio).toBe(YO.yo_domicilio);
  });
  it('no termina una factura a la que le falta algo o con fecha imposible, y no gasta número', async () => {
    const malas = [await factura({ cli_nif: '' }), await factura({ iva_modo: 'sin' }), await factura({ fac_fecha: '2099-01-01' }), await factura({ fac_fecha: 'ayer' })];
    expect((await Promise.all(malas.map((f) => pide({ accion: 'terminar', id: f.id, rev: 1 })))).map((x) => [x.s, x.error])).toEqual([[400, 'falta'], [400, 'falta'], [400, 'fecha'], [400, 'falta']]);
    const f = await factura();
    await pide({ accion: 'terminar', id: f.id, rev: 1 });
    expect((await pide({ accion: 'terminar', id: (await factura({ fac_fecha: `${ANO}-01-01` })).id, rev: 1 })).error).toBe(hoy === `${ANO}-01-01` ? undefined : 'fecha');
    expect((await pide()).series[`F${ANO}`]).toBe(1);
  });
  it('el número no se puede escribir a mano y el importe lo calcula el servidor', async () => {
    const p = await nuevo('presupuesto', datos({ pre_fecha: hoy, pre_num: 'P2000-999' }));
    expect((await pide(undefined, `?id=${p.id}`)).datos.v.pre_num).toBeUndefined();
    const t = await pide({ accion: 'terminar', id: p.id, rev: 1 });
    await pide({ accion: 'guardar', id: p.id, rev: t.rev, tipo: 'presupuesto', datos: datos({ pre_fecha: hoy, pre_num: 'otro' }), sello: true });
    const d = (await pide()).documentos[0];
    expect([d.numero, d.importe, (await pide(undefined, `?id=${p.id}`)).datos.v.pre_num]).toEqual([t.numero, 121000, t.numero]);
  });
  it('rechaza casillas inventadas, textos enormes y versiones viejas', async () => {
    const id = crypto.randomUUID(), g = (d: object, rev = 0) => pide({ accion: 'guardar', id, rev, tipo: 'factura', datos: d, sello: true });
    expect((await g({ v: { inventada: 'x' }, lineas: [] })).s).toBe(400);
    expect((await pide('x'.repeat(90_000))).s).toBe(413);
    expect((await pide('{')).s).toBe(400);
    expect((await g(datos())).rev).toBe(1);
    expect((await g(datos())).s).toBe(409);
    expect((await g(datos(), 1)).rev).toBe(2);
    expect((await g(datos(), 1)).s).toBe(409);
  });
  it('la papelera guarda, devuelve y no deja cambiar nada mientras tanto', async () => {
    const f = await factura(), t = await pide({ accion: 'terminar', id: f.id, rev: 1 }), b = await nuevo('presupuesto', datos());
    expect((await pide({ accion: 'borrar', ids: [f.id, b.id] })).s).toBe(200);
    expect((await pide()).documentos.every((x: { borrado: string | null }) => x.borrado)).toBe(true);
    expect((await pide({ accion: 'estado', id: f.id, estado: 'cobrada' })).s).toBe(400);
    expect((await pide({ accion: 'terminar', id: b.id, rev: 1 })).s).toBe(409);
    expect((await pide({ accion: 'guardar', id: b.id, rev: 1, tipo: 'presupuesto', datos: datos(), sello: true })).error).toBe('papelera');
    await pide({ accion: 'restaurar', ids: [f.id] });
    const d = await pide(undefined, `?id=${f.id}`);
    expect([d.borrado, d.numero]).toEqual([null, t.numero]);
  });
  it('solo elimina del todo la última factura, sin cobrar y sin nada detrás, y no deja huecos', async () => {
    const l: string[] = []; for (let i = 0; i < 3; i++) { const f = await factura(); await pide({ accion: 'terminar', id: f.id, rev: 1 }); l.push(f.id); }
    await pide({ accion: 'borrar', ids: [l[0]] });
    expect(await pide({ accion: 'eliminar', ids: [l[0]] })).toMatchObject({ n: 0, no: [`F${ANO}-001`] });
    expect(() => e.DB.db.exec("DELETE FROM documentos WHERE numero LIKE '%-001'")).toThrow(/terminada/);
    // Las dos últimas juntas, en cualquier orden y pulsando dos veces a la vez
    await pide({ accion: 'borrar', ids: [l[1], l[2]] });
    const r = await Promise.all([1, 2].map(() => pide({ accion: 'eliminar', ids: [l[1], l[2]] })));
    expect(r.reduce((a, x) => a + x.n, 0)).toBe(2);
    expect((await pide()).series).toEqual({ [`F${ANO}`]: 1 });
    const g = await factura();
    expect((await pide({ accion: 'terminar', id: g.id, rev: 1 })).numero).toBe(`F${ANO}-002`);
    // Cobrada o con una rectificativa detrás, se queda
    await pide({ accion: 'estado', id: g.id, estado: 'cobrada' }); await pide({ accion: 'borrar', ids: [g.id] });
    expect((await pide({ accion: 'eliminar', ids: [g.id] })).no).toEqual([`F${ANO}-002`]);
    // Queda apuntado qué se eliminó, sin datos del cliente
    const reg = e.DB.db.prepare("SELECT detalle FROM registro WHERE que = 'documento eliminado' ORDER BY id").all() as { detalle: string }[];
    expect(reg.map((x) => JSON.parse(x.detalle))).toEqual([{ tipo: 'factura', numero: `F${ANO}-003` }, { tipo: 'factura', numero: `F${ANO}-002` }]);
  });
  it('cada documento lleva el sello del estudio, el segundo, los dos o ninguno', () => {
    const n = (o: object, id: Tipo = 'factura') => { const h = hoja(id, datos({ fac_fecha: hoy, cob_f: '2026-12-20' }), YO, o); return [(h.match(/<svg class="sello/g) ?? []).length, /PAGADO/.test(h), /RECIBIDO/.test(h)]; };
    expect(n({})).toEqual([0, false, false]);
    expect(n({ sello: true })).toEqual([1, false, false]);
    expect(n({ marca: 'pagado:2026-12-22' })).toEqual([1, true, false]);
    expect(n({ sello: true, marca: 'recibido:2026-12-22' })).toEqual([2, false, true]);
    expect(n({ sello: true, marca: 'recibido' }, 'condiciones')).toEqual([2, false, true]);
    expect(hoja('recibo', datos({ cob_f: '2026-12-20' }), YO, { marca: 'pagado' })).toContain('20/12/2026');
  });
  it('no acepta sellos inventados', async () => {
    const f = await factura();
    for (const m of ['<b>', 'pagado:ayer', 'otro:2026-12-22', ':2026-12-22']) expect((await pide({ accion: 'sello', id: f.id, sello: true, marca: m })).s).toBe(400);
  });
  it('guarda cada cliente una vez', async () => {
    const a = await pide({ accion: 'cliente', datos: { cli_nombre: 'Ana', cli_nif: '' } });
    expect((await pide({ accion: 'cliente', datos: { cli_nombre: 'ana', cli_nif: '00000000T' } })).id).toBe(a.id);
    expect((await pide({ accion: 'cliente', datos: { cli_nombre: 'Ana María', cli_nif: '00000000-t' } })).id).toBe(a.id);
    expect((await pide({ accion: 'cliente', datos: { cli_nombre: 'Ana María', cli_nif: 'X0000000T' } })).id).not.toBe(a.id);
    expect((await pide()).clientes).toHaveLength(2);
  });
  it('avisa por correo si cambia la cuenta bancaria, sin escribirla entera, y rechaza una mal copiada', async () => {
    await pide({ accion: 'ajustes', datos: { ...YO, yo_tel: '1' } });
    expect(e.CORREO.send).not.toHaveBeenCalled();
    expect((await pide({ accion: 'ajustes', datos: { ...YO, yo_iban: 'ES00 1' } })).error).toBe('iban');
    await pide({ accion: 'ajustes', datos: { ...YO, yo_iban: 'GB82 WEST 1234 5698 7654 32' } });
    const m = JSON.stringify(e.CORREO.send.mock.calls);
    expect(e.CORREO.send).toHaveBeenCalledTimes(1);
    expect(m).toContain('5432'); expect(m).not.toContain('WEST');
  });
  it('la numeración inicial solo se elige antes de la primera factura', async () => {
    expect((await pide({ accion: 'serie', letra: 'F', ultimo: 12 })).s).toBe(200);
    expect((await pide({ accion: 'terminar', id: (await factura()).id, rev: 1 })).numero).toBe(`F${ANO}-013`);
    expect((await pide({ accion: 'serie', letra: 'F', ultimo: 1 })).s).toBe(409);
  });
  it('rectificar resta y lleva su propia serie', async () => {
    const r = await nuevo('rectificativa', datos({ ret: '15', rec_de: `F${ANO}-001`, rec_de_f: hoy, rec_fecha: hoy, rec_motivo: 'Devolución', rec_imp: '100' }));
    expect((await pide({ accion: 'terminar', id: r.id, rev: 1 })).numero).toBe(`R${ANO}-001`);
    expect((await pide()).documentos[0].importe).toBe(-10600);
    expect(resumen('rectificativa', datos({ rec_imp: '-100' })).importe).toBe(-12100);
    // Anular una factura sin pagar no promete una devolución
    const papel = hoja('rectificativa', datos({ rec_imp: '100' }), {}, { numero: null });
    expect(papel).toContain('Si la factura que se corrige no está pagada, se descuenta de ella');
    expect(papel).not.toContain('devuelvo');
    expect(hoja('rectificativa', datos({ rec_imp: '100', iva_modo: 'sin', iva_motivo: 'otro', iva_texto: 'Texto propio' }), {}, { numero: null })).not.toContain('no sujeto');
  });
});
