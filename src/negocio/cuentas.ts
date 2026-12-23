/**
 * Las cuentas y las reglas de cada documento del negocio. Lo usan el panel y el servidor, para que los dos digan lo mismo.
 * Todo va en céntimos: ninguna suma baila.
 */
export type Campos = Record<string, string>;
export interface Linea { c: string; q: string; p: string }
/** Lo que se ha escrito en un documento: campos sueltos y líneas de precio. */
export interface Datos { v: Campos; lineas: Linea[] }
export interface Importe { base: number; iva: number; total: number; ret: number; pagar: number }
export interface Fila { c: string; q: number; p: number | null; t: number | null }
interface Tramo extends Importe { p: number; cuando: string; n: string }
export interface Cuentas {
  /** Textos listos para poner en los huecos de las plantillas. */
  t: Campos;
  tipo: string; ivaP: number; retP: number; motivo: string;
  filas: Fila[]; bruto: number; dto: number; hay: boolean; tot: Importe; tramos: Tramo[];
  fac: (Importe & { l: Fila[]; bruto: number; dto: number }) | null;
  rec: Importe | null; cam: Importe | null; mes: Importe | null;
}

/** Serie: letra de la numeración. `fija`: una vez terminada no se puede tocar, solo corregir con una rectificativa. */
export const TIPOS = {
  presupuesto: { serie: 'P', num: 'pre_num', fecha: 'pre_fecha' },
  factura: { serie: 'F', num: 'fac_num', fecha: 'fac_fecha', fija: true },
  rectificativa: { serie: 'R', num: 'rec_num', fecha: 'rec_fecha', fija: true },
  recibo: { serie: 'C', num: 'cob_num', fecha: 'cob_f' },
  // Pide un pago sin ser factura: usa las mismas casillas de precio y fechas
  solicitud: { serie: 'S', num: 'sol_num', fecha: 'fac_fecha' },
  'contrato-proyecto': { fecha: 'con_fecha' }, 'contrato-marco': { fecha: 'con_fecha' }, 'contrato-mantenimiento': { fecha: 'con_fecha' }, acuerdo: { fecha: 'con_fecha' },
  condiciones: { fecha: '' }, politica: { fecha: '' }, particulares: { fecha: '' }, ficha: { fecha: '' },
  cambio: { fecha: 'cam_f' }, entrega: { fecha: 'ent_f' }, datos: { fecha: 'con_fecha' }, retencion: { fecha: 'con_fecha' },
} as const satisfies Record<string, { serie?: string; num?: string; fecha: string; fija?: boolean }>;
export type Tipo = keyof typeof TIPOS;
export const regla = (t: Tipo): { serie?: string; num?: string; fecha: string; fija?: boolean } => TIPOS[t];

/** Por qué un documento va sin IVA. En una factura la ley obliga a decirlo. */
export const MOTIVOS: Record<string, { n: string; mencion: string; factura: boolean }> = {
  aparte: { n: 'Precio sin IVA, se suma después', mencion: 'Precios sin IVA. En la factura se suma el IVA y, si corresponde, se resta la retención.', factura: false },
  ue: { n: 'Empresa de otro país de la Unión Europea', mencion: '**Inversión del sujeto pasivo.** Operación no sujeta al IVA español: artículo 69.Uno.1.º de la Ley 37/1992 y artículos 44 y 196 de la Directiva 2006/112/CE.', factura: true },
  fuera: { n: 'Empresa de fuera de la Unión Europea', mencion: 'Operación no sujeta al IVA español por reglas de localización: artículo 69.Uno.1.º de la Ley 37/1992.', factura: true },
  canarias: { n: 'Empresa de Canarias, Ceuta o Melilla', mencion: 'Operación no sujeta al IVA por reglas de localización: artículo 69.Uno.1.º de la Ley 37/1992.', factura: true },
  exenta: { n: 'Actividad exenta de IVA', mencion: 'Operación exenta de IVA: artículo 20 de la Ley 37/1992.', factura: true },
  otro: { n: 'Otro motivo', mencion: '', factura: true },
};

/** El segundo sello: lo que pone y su tinta. El primero es siempre el del estudio. */
export const MARCAS: Record<string, { n: string; tinta: string }> = {
  recibido: { n: 'Recibido', tinta: '' }, pagado: { n: 'Pagado', tinta: 'verde' }, aceptado: { n: 'Aceptado', tinta: 'verde' }, entregado: { n: 'Entregado', tinta: '' }, copia: { n: 'Copia', tinta: '' }, anulado: { n: 'Anulado', tinta: 'roja' },
};
/** «pagado:2026-12-22» → ['pagado', '2026-12-22'] */
export const parteMarca = (m = ''): [string, string] => { const [a = '', f = ''] = m.split(':'); return MARCAS[a] ? [a, f] : ['', '']; };

export const centimos = (x: string | undefined): number | null => {
  let s = (x ?? '').replace(/[€\s]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s);
  return s === '' || !Number.isFinite(n) ? null : Math.round(n * 100);
};
const cifra = (c: number, d: number) => (Math.abs(c) / 100).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: 2, useGrouping: 'always' });
/** 1.000 € o 1.000,50 €, para los textos. */
export const euros = (c: number) => `${c < 0 ? '−' : ''}${cifra(c, c % 100 ? 2 : 0)} €`;
/** Siempre con dos decimales, para las tablas. */
export const euros2 = (c: number) => `${c < 0 ? '−' : ''}${cifra(c, 2)} €`;

const ISO = /^\d{4}-\d\d-\d\d$/;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const dia = (iso = '') => { if (!ISO.test(iso)) return ''; const [y, m, d] = iso.split('-').map(Number); return `${d} de ${MESES[m! - 1]} de ${y}`; };
export const corta = (iso = '') => (ISO.test(iso) ? iso.split('-').reverse().join('/') : '');
export const suma = (iso = '', n: string | number = 0) => { if (!ISO.test(iso) || !Number.isFinite(Number(n))) return ''; const t = new Date(`${iso}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + Number(n)); return t.toISOString().slice(0, 10); };
/** Todo se paga dentro del plazo y, como muy tarde, el último día del mes en que se pide. */
export const limite = (iso = '', dias: string | number = 0): string => { const f = suma(iso, dias); if (!f) return ''; const [y, m] = iso.split('-').map(Number), fin = new Date(Date.UTC(y!, m!, 0, 12)).toISOString().slice(0, 10); return f < fin ? f : fin; };
const pct = (c: number, p: number) => Math.round((c * p) / 100);

export const PLANES: Record<string, [number, string][]> = {
  '50-50': [[50, 'Al aceptar el presupuesto'], [50, 'Antes de publicar']],
  '40-30-30': [[40, 'Al aceptar el presupuesto'], [30, 'Al aprobar el diseño'], [30, 'Antes de publicar']],
  100: [[100, 'Al aceptar el presupuesto']],
};
const ORDEN = ['Primer pago', 'Segundo pago', 'Tercer pago'];

/** Si no se ha elegido nada, una empresa de fuera de España va sin IVA y el resto, con IVA. */
export const modoIva = (v: Campos): { con: boolean; motivo: string } => {
  const auto = v.cli_tipo === 'ue' || v.cli_tipo === 'fuera' ? v.cli_tipo : '';
  const con = v.iva_modo ? v.iva_modo !== 'sin' : !auto;
  return { con, motivo: con ? '' : v.iva_motivo || auto };
};

export function calcula(d: Datos, yo: Campos = {}): Cuentas {
  const v: Campos = { ...yo, ...d.v }, tipo = v.cli_tipo ?? '', { con, motivo } = modoIva(v);
  const ivaP = con ? Number(v.iva_tipo) || 21 : 0, retP = tipo === 'empresa' && (con || (motivo && motivo !== 'aparte')) ? Number(v.ret) || 0 : 0;
  const imp = (b: number): Importe => { const iva = pct(b, ivaP), ret = pct(b, retP); return { base: b, iva, total: b + iva, ret, pagar: b + iva - ret }; };
  const filas = d.lineas.filter((x) => x.c.trim() || x.p.trim()).map((x): Fila => { const q = Number(x.q.replace(',', '.')) || 1, p = centimos(x.p); return { c: x.c.trim(), q, p, t: p === null ? null : Math.round(p * q) }; });
  const bruto = filas.reduce((a, x) => a + (x.t ?? 0), 0), dto = pct(bruto, Math.min(100, Math.max(0, Number((v.dto ?? '').replace(',', '.')) || 0))), hay = filas.some((x) => x.t !== null), base = bruto - dto;
  const plan = PLANES[v.plan ?? ''] ?? PLANES[base > 100000 ? '40-30-30' : '50-50']!;
  // Los primeros pagos van en euros enteros y el último recoge el resto: así las facturas suman lo mismo que el presupuesto
  let queda = imp(base);
  const tramos = plan.map(([p, cuando], i): Tramo => {
    const ultimo = i === plan.length - 1, x = ultimo ? queda : imp(Math.round((base * p) / 10000) * 100);
    queda = { base: queda.base - x.base, iva: queda.iva - x.iva, total: queda.total - x.total, ret: queda.ret - x.ret, pagar: queda.pagar - x.pagar };
    return { ...x, p, cuando, n: plan.length > 1 ? ORDEN[i]! : 'Pago único' };
  });
  const uno = (k: string) => { const c = centimos(v[k]); return c === null ? null : imp(c); };
  const tot = imp(base), mes = uno('mes_imp'), cam = uno('cam_imp'), r = centimos(v.rec_imp), rec = r === null ? null : imp(-Math.abs(r));
  const precio = (x: Importe | null, tras = '') => (!x ? '' : con ? `**${euros(x.base)}${tras} más IVA**, ${euros(x.total)} en total` : motivo === 'aparte' || !motivo ? `**${euros(x.base)}${tras}**, sin IVA (el que corresponda por ley se suma en la factura)` : `**${euros(x.base)}${tras}**, sin IVA`);

  // Qué se cobra en esta factura: las líneas escritas, un pago del presupuesto, el mes o un cambio
  const que = v.fac_que || 'libre', ref = v.pre_num ? ` del presupuesto ${v.pre_num}` : '', de = v.titulo ? `: ${v.titulo}` : '', tramo = tramos[Number(que)];
  const sola = (x: Importe, c: string) => ({ ...x, l: [{ c, q: 1, p: x.base, t: x.base }], bruto: x.base, dto: 0 });
  let fac: Cuentas['fac'] = null;
  if (que === 'mes') { const [, m, y] = dia(v.fac_fecha).split(' de '); if (mes) fac = sola(mes, `Servicio mensual${m ? ` de ${m} de ${y}` : ''}${de}`); }
  else if (que === 'cambio') { if (cam) fac = sola(cam, `Cambio aprobado${ref}: ${v.cam_texto ?? ''}`); }
  else if (que === 'libre' || (tramo && tramos.length === 1)) { if (hay) fac = { ...tot, l: filas, bruto, dto }; }
  else if (hay && tramo) fac = sola(tramo, `${tramo.n} (${tramo.p} %)${ref}${de}`);
  const faltan = tramo ? tramos.slice(Number(que) + 1).reduce((a, x) => a + x.pagar, 0) : 0;

  const t: Campos = {
    ...v,
    pre_fechaT: dia(v.pre_fecha), pre_valido: dia(suma(v.pre_fecha, v.pre_dias)), fecha_contrato: dia(v.con_fecha), mes_inicio: dia(v.mes_desde), mes_fin: dia(doce(v.mes_desde)), cam_fechaT: dia(v.cam_f), ent_fechaT: dia(v.ent_f), ent_garantia: dia(suma(v.ent_f, v.garantia)),
    base_txt: hay ? euros(base) : '', total_txt: hay ? euros(tot.total) : '', precio: precio(hay ? tot : null), precio_mes: precio(mes, ' al mes'), precio_cambio: precio(cam),
    precio_corto: !hay ? '' : con ? `${euros(tot.total)}, IVA incluido` : motivo === 'aparte' ? `${euros(base)} más IVA` : euros(base),
    hora_txt: euroTexto(v.hora), mes_txt: mes ? euros(mes.base) : '', cam_base: cam ? euros(cam.base) : '', cam_dias: v.cam_dias ? (/^\d+$/.test(v.cam_dias) ? `${v.cam_dias} ${v.cam_dias === '1' ? 'día' : 'días'}` : v.cam_dias) : '',
    fac_total: fac ? euros2(fac.pagar) : '', fac_fechaT: dia(v.fac_fecha), fac_vence: dia(limite(v.fac_fecha, v.fac_dias)), fac_opT: dia(v.fac_op), concepto: fac ? fac.l.map((x) => x.c).filter(Boolean).join(' · ') : '',
    rec_fechaT: dia(v.rec_fecha), rec_de_fecha: dia(v.rec_de_f), rec_nota: rec ? `Importe a favor del Cliente: **${euros2(-rec.pagar)}**. Si la factura que se corrige no está pagada, se descuenta de ella.` : '',
    cob_fecha: v.cob_texto?.trim() || dia(v.cob_f), cob_fT: dia(v.cob_f), cob_pendiente: v.cob_nota?.trim() ? v.cob_nota : !fac || !tramo ? '' : faltan ? `Queda pendiente del presupuesto: ${euros2(faltan)}.` : 'Con este pago queda abonado todo el presupuesto.',
    trato: v.cli_trato || ((v.cli_contacto || (tipo === 'particular' ? v.cli_nombre : '')) ?? '').trim().split(' ')[0]!,
  };
  return { t, tipo, ivaP, retP, motivo, filas, bruto, dto, hay, tot, tramos, fac, rec, cam, mes };
}
/** El último día de una permanencia de doce meses. */
const doce = (iso = '') => (ISO.test(iso) ? suma(`${Number(iso.slice(0, 4)) + 1}${iso.slice(4) === '-02-29' ? '-03-01' : iso.slice(4)}`, -1) : '');
const euroTexto = (s?: string) => { const c = centimos(s); return c === null ? '' : euros(c); };

/** Letra o cifra de control de un NIF, NIE o CIF español. No dice que exista, solo que está bien escrito. */
export function nifBien(s: string): boolean {
  const x = s.toUpperCase().replace(/[\s.-]/g, '').replace(/^ES(?=.{9}$)/, '');
  if (/^[XYZ\d]\d{7}[A-Z]$/.test(x)) return 'TRWAGMYFPDXBNJZSQVHLCKE'[Number(x.slice(0, 8).replace(/^[XYZ]/, (c) => String('XYZ'.indexOf(c)))) % 23] === x[8];
  if (!/^[ABCDEFGHJKLMNPQRSUVW]\d{7}[0-9A-J]$/.test(x)) return false;
  const n = x.slice(1, 8).split('').reduce((a, c, i) => a + (i % 2 ? +c : [0, 2, 4, 6, 8, 1, 3, 5, 7, 9][+c]!), 0), k = (10 - (n % 10)) % 10;
  return x[8] === String(k) || x[8] === 'JABCDEFGHI'[k];
}
/** Cifras de control de una cuenta. Evita que un número mal copiado llegue a una factura. */
export function ibanBien(s: string): boolean {
  const x = s.toUpperCase().replace(/\s/g, '');
  if (!/^[A-Z]{2}\d{2}[A-Z\d]{11,30}$/.test(x) || (x.startsWith('ES') && x.length !== 24)) return false;
  return [...(x.slice(4) + x.slice(0, 4))].reduce((r, c) => Number(`${r}${parseInt(c, 36)}`) % 97, 0) === 1;
}

/** Lo que falta para poder terminar un documento con número. Cada cosa, con la casilla donde se arregla. */
export function falta(tipo: Tipo, d: Datos, yo: Campos): [campo: string, que: string][] {
  const c = calcula(d, yo), v = c.t, o: [string, string][] = [], pide = (k: string, n: string) => { if (!v[k]?.trim()) o.push([k, n]); };
  if (!regla(tipo).serie) return o;
  pide('cli_tipo', 'qué tipo de cliente es'); pide('cli_nombre', 'nombre del cliente');
  const fiscal = tipo === 'factura' || tipo === 'rectificativa';
  if (fiscal) {
    if (v.alta === 'no') o.push(['yo_alta', 'darte de alta en Hacienda (cuando lo estés, cámbialo en Mis datos)']);
    pide('cli_nif', 'NIF del cliente'); pide('cli_domicilio', 'dirección del cliente');
    pide('yo_nombre', 'tu nombre (en Mis datos)'); pide('yo_nif', 'tu NIF (en Mis datos)'); pide('yo_domicilio', 'tu dirección (en Mis datos)');
    if (!c.ivaP && !MOTIVOS[c.motivo]?.factura) o.push(['iva_motivo', 'por qué va sin IVA']);
    if (c.motivo === 'otro') pide('iva_texto', 'el texto que explica por qué va sin IVA');
  }
  if (tipo === 'presupuesto') { pide('titulo', 'nombre del trabajo'); if (!c.hay || c.tot.base <= 0) o.push(['lineas', 'un precio']); }
  if (tipo === 'factura' || tipo === 'recibo' || tipo === 'solicitud') {
    if (!c.fac || c.fac.base <= 0) o.push(['lineas', 'un precio']);
    else if (c.fac.l.some((x) => !x.c || x.t === null)) o.push(['lineas', 'el concepto y el precio de cada línea']);
  }
  if ((tipo === 'factura' || tipo === 'solicitud') && (v.fac_pago || 'Transferencia') === 'Transferencia' && !ibanBien(v.yo_iban ?? '')) o.push(['yo_iban', 'tu número de cuenta (en Mis datos)']);
  if (tipo === 'rectificativa') { pide('rec_de', 'qué factura corriges'); pide('rec_de_f', 'la fecha de esa factura'); pide('rec_motivo', 'el motivo'); if (!c.rec?.base) o.push(['rec_imp', 'el importe']); }
  return o;
}

/** Lo que se enseña en la lista de documentos, sacado del propio documento. */
export function resumen(tipo: Tipo, d: Datos, yo: Campos = {}) {
  const c = calcula(d, yo), v = d.v, f = regla(tipo).fecha;
  const importe = tipo === 'rectificativa' ? c.rec?.pagar : tipo === 'factura' || tipo === 'recibo' || tipo === 'solicitud' ? c.fac?.pagar : tipo === 'cambio' ? c.cam?.total : tipo === 'contrato-mantenimiento' ? c.mes?.total : tipo === 'presupuesto' || tipo === 'contrato-proyecto' || tipo === 'acuerdo' ? (c.hay ? c.tot.total : undefined) : undefined;
  return {
    nombre: (v.cli_nombre ?? '').trim(), titulo: (v.titulo || (c.fac?.l[0]?.c ?? '')).trim().slice(0, 200), fecha: (f && v[f]) || '',
    vence: tipo === 'factura' || tipo === 'solicitud' ? limite(v.fac_fecha, v.fac_dias) : tipo === 'presupuesto' ? suma(v.pre_fecha, v.pre_dias) : '', importe: importe ?? null,
  };
}
