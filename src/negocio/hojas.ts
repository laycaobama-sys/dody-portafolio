/** Convierte las plantillas y las cuentas en hojas A4 listas para imprimir. Todo lo que escribe una persona pasa por `esc`. */
import { calcula, corta, euros2, MARCAS, MOTIVOS, parteMarca, regla, type Campos, type Cuentas, type Datos, type Fila, type Importe, type Tipo } from './cuentas';
import { sello } from './sello';
import { C, DOCS, GUIA, MENSAJES, type Plantilla } from './textos';

export const esc = (s: string | number) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const lista = (s = '') => s.split('\n').map((x) => x.trim()).filter(Boolean);
/** Cómo se llama cada hueco y en qué casilla se rellena, si no es la suya. */
export const HUECOS: Record<string, [string, string?]> = {
  yo_nombre: ['Tu nombre'], yo_marca: ['Tu marca'], yo_nif: ['Tu NIF'], yo_domicilio: ['Tu dirección'], yo_email: ['Tu correo'], yo_tel: ['Tu teléfono'], yo_iban: ['Tu número de cuenta'],
  cli_nombre: ['Nombre o empresa'], cli_nif: ['NIF del cliente'], cli_domicilio: ['Dirección del cliente'], cli_email: ['Correo del cliente'], cli_contacto: ['Persona que firma'],
  pre_num: ['Número de presupuesto'], pre_valido: ['Fecha límite', 'pre_dias'], titulo: ['Nombre del trabajo'], plazo: ['Plazo'], precio: ['Precio', 'lineas'], precio_corto: ['Precio', 'lineas'], precio_mes: ['Precio al mes', 'mes_imp'], precio_cambio: ['Precio del cambio', 'cam_imp'], hora_txt: ['Precio por hora', 'hora'],
  lugar: ['Ciudad'], fecha_contrato: ['Fecha', 'con_fecha'], rondas: ['Rondas'], garantia: ['Días'], dias_respuesta: ['Días'], dias_conformidad: ['Días'], mes_inicio: ['Fecha de inicio', 'mes_desde'], mes_fin: ['Fecha de fin', 'mes_desde'], sol_num: ['Número de la solicitud'], mes_txt: ['Precio al mes', 'mes_imp'], respuesta: ['Tiempo de respuesta'],
  fac_num: ['Número de factura'], fac_total: ['Importe', 'lineas'], fac_vence: ['Vencimiento', 'fac_dias'], concepto: ['Concepto', 'lineas'], rec_de: ['Factura corregida'], rec_de_fecha: ['Fecha de esa factura', 'rec_de_f'], rec_motivo: ['Motivo'], cob_fecha: ['Fecha del pago', 'cob_f'], cob_forma: ['Forma de pago'],
  cam_texto: ['Qué se cambia'], cam_base: ['Precio del cambio', 'cam_imp'], cam_dias: ['Días'], cam_pago: ['Cuándo se paga'], ent_url: ['Dirección web'], ent_garantia: ['Fecha', 'ent_f'], ent_pendiente: ['Nada, o lo que falte'], dat_fin: ['Para qué'], dat_quien: ['Clientes, usuarios…'], dat_tipos: ['Nombre, correo…'], trato: ['Nombre', 'cli_contacto'],
};
const hueco = (k: string, n = HUECOS[k]?.[0] ?? k) => `<span class="hueco" data-k="${esc(HUECOS[k]?.[1] ?? k)}">${esc(n)}</span>`;

/** Lo que cambia de una hoja a otra sin ser parte de las cuentas. */
export interface Opciones { sello?: boolean; marca?: string; numero?: string | null }
type V = Cuentas & { o: Opciones; doc: Plantilla };
const val = (v: V, k: string) => (v.t[k]?.trim() ? esc(v.t[k]) : hueco(k));
/** En un documento ya terminado, lo que no se rellenó desaparece. En un borrador se ve el hueco. */
const si = (v: V, k: string, antes = '') => (v.o.numero && !v.t[k]?.trim() ? '' : antes + val(v, k));
const puntos = (s: string | undefined, n: number) => `<ul>${lista(s).map((x) => `<li>${esc(x)}</li>`).join('') || '<li><span class="raya"></span></li>'.repeat(n)}</ul>`;
const filas = (r: [string, string][]) => `<table class="kv"><tbody>${r.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;
/** Franja con los datos que se buscan primero: fecha, vencimiento, importe. */
const franja = (r: [string, string][]) => `<dl class="franja">${r.map(([a, b], i) => `<div${i === r.length - 1 ? ' class="fin"' : ''}><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const partes = (v: V) => `<div class="partes"><section><h3>De</h3><b>${val(v, 'yo_nombre')}</b><p>${val(v, 'yo_marca')}<br>NIF ${val(v, 'yo_nif')}<br>${val(v, 'yo_domicilio')}</p></section><section><h3>Para</h3><b>${val(v, 'cli_nombre')}</b><p>${v.t.cli_contacto && v.tipo !== 'particular' ? `A la atención de ${esc(v.t.cli_contacto)}<br>` : ''}${[si(v, 'cli_nif', 'NIF '), si(v, 'cli_domicilio')].filter(Boolean).join('<br>')}${v.t.cli_email ? `<br>${esc(v.t.cli_email)}` : ''}</p></section></div>`;
const tabla = (l: Fila[]) => { const q = l.some((x) => x.q !== 1);
  return `<table class="lineas"><thead><tr><th>Concepto</th>${q ? '<th class="r">Cantidad</th><th class="r">Precio</th>' : ''}<th class="r">Importe</th></tr></thead><tbody>${(l.length ? l : [{ c: '', q: 1, p: null, t: null }]).map((x) => `<tr><td>${x.c ? esc(x.c).replace(/\n/g, '<br>') : hueco('lineas', 'Concepto')}</td>${q ? `<td class="r">${String(x.q).replace('.', ',')}</td><td class="r">${x.p === null ? '' : euros2(x.p)}</td>` : ''}<td class="r">${x.t === null ? hueco('lineas', 'Precio') : euros2(x.t)}</td></tr>`).join('')}</tbody></table>`; };
function totales(v: V, x: Importe | null, bruto: number, dto: number, fin: string) {
  const f = (a: string, b: string, c = '') => `<tr${c && ` class="${c}"`}><th>${a}</th><td class="r">${b}</td></tr>`, e = (c?: number) => (x ? euros2(c!) : hueco('lineas', '€')), solo = !v.ivaP && v.motivo === 'aparte';
  return `<table class="suma"><tbody>${dto ? f('Suma', euros2(bruto)) + f(`Descuento${v.t.dto ? ` (${esc(v.t.dto)} %)` : ''}`, euros2(-dto)) : ''}${solo ? f('Total sin IVA', e(x?.base), 'fin') : `${f('Base imponible', e(x?.base))}${f(v.ivaP ? `IVA (${v.ivaP} %)` : v.motivo === 'aparte' || v.motivo === 'otro' || !v.motivo ? 'IVA' : v.motivo === 'exenta' ? 'IVA (exento)' : 'IVA (no sujeto)', !v.ivaP && v.motivo === 'aparte' ? 'aparte' : !v.ivaP && !v.motivo ? hueco('iva_motivo', 'Por elegir') : e(x?.iva))}${v.retP ? f('Total', e(x?.total)) + f(`Retención de IRPF (${v.retP} %)`, x ? `${x.ret < 0 ? '+' : ''}${euros2(-x.ret)}` : e()) : ''}${f(fin, e(x?.pagar), 'fin')}`}</tbody></table>`;
}
const cobro = (v: V) => { const p = v.t.fac_pago || 'Transferencia';
  return `<div class="cobro"><h3>Cómo pagar</h3>${filas([['Forma de pago', esc(p)], ...(p === 'Transferencia' ? [['Cuenta (IBAN)', `<b class="iban">${val(v, 'yo_iban')}</b>`], ['Titular', val(v, 'yo_nombre')]] as [string, string][] : p === 'Bizum' ? [['Teléfono', val(v, 'yo_tel')]] as [string, string][] : []), ['Concepto', v.o.numero ? esc(v.o.numero) : `Número de esta ${v.doc.id === 'solicitud' ? 'solicitud' : 'factura'}`]])}</div>`; };
/** El segundo sello de un documento, con su fecha. En un recibo, si no se dice otra, es la del pago. */
export const segundoSello = (m = '', nif = '', porDefecto = '') => { const [k, f] = parteMarca(m), x = MARCAS[k]; return x ? sello(nif, x.n.toUpperCase(), corta(f || porDefecto), x.tinta) : ''; };
/** Los sellos del documento: el del estudio, el segundo, los dos o ninguno. */
const sellos = (v: V) => { const l = [v.o.sello ? sello(v.t.yo_nif) : '', segundoSello(v.o.marca, v.t.yo_nif, v.doc.id === 'recibo' && !v.t.cob_texto ? v.t.cob_f : '')].filter(Boolean); return l.length ? `<span class="sellos${l.length > 1 ? ' sellos--dos' : ''}">${l.join('')}</span>` : ''; };
const firma = (titulo: string, nombre: string, extra = '', dentro = '') => `<td>${titulo}<span class="sitio">${dentro}</span><b>${nombre}</b>${extra}</td>`;
const firmaCliente = (v: V, t: string) => firma(t, v.tipo === 'particular' || (v.o.numero && !v.t.cli_contacto) ? val(v, 'cli_nombre') : val(v, 'cli_contacto'), v.tipo !== 'particular' && v.t.cli_nombre && (v.t.cli_contacto || !v.o.numero) ? `<br>${esc(v.t.cli_nombre)}` : '');
const firmas = (...td: string[]) => `<table class="firmas"><tbody><tr>${td.join('')}</tr></tbody></table>`;
const RAYA = '<span class="raya"></span>', rayas = (...a: string[]) => filas(a.map((x) => [x, RAYA]));
const num = (v: V) => (v.t.pre_num ? esc(v.t.pre_num) : hueco('pre_num'));

const BLOQUES: Record<string, (v: V) => string> = {
  'datos-presupuesto': (v) => `${franja([['Fecha', corta(v.t.pre_fecha) || hueco('pre_fecha', 'Fecha')], ['Vale hasta', val(v, 'pre_valido')], ['Plazo', val(v, 'plazo')], [v.ivaP ? 'Total con IVA' : v.motivo === 'aparte' ? 'Total sin IVA' : 'Total', v.hay ? euros2(v.tot.total) : hueco('lineas', 'Precio')]])}${partes(v)}`,
  'datos-factura': (v) => `${franja([['Fecha de la factura', v.t.fac_fechaT || hueco('fac_fecha', 'Fecha')], ...(v.t.fac_opT && v.t.fac_opT !== v.t.fac_fechaT ? [['Fecha del trabajo o del cobro', v.t.fac_opT]] as [string, string][] : []), ['Vence el', val(v, 'fac_vence')], ['Total a pagar', v.fac ? euros2(v.fac.pagar) : hueco('lineas', 'Precio')]])}${partes(v)}`,
  'datos-solicitud': (v) => `${franja([['Fecha', v.t.fac_fechaT || hueco('fac_fecha', 'Fecha')], ['Fecha límite', val(v, 'fac_vence')], ['Total a pagar', v.fac ? euros2(v.fac.pagar) : hueco('lineas', 'Precio')]])}${partes(v)}`,
  'cierre-solicitud': (v) => `<div class="cierre">${cobro(v)}${v.ivaP ? totales(v, v.fac, v.fac?.bruto ?? 0, v.fac?.dto ?? 0, 'Total a pagar') : `<table class="suma"><tbody>${v.fac?.dto ? `<tr><th>Descuento</th><td class="r">${euros2(-v.fac.dto)}</td></tr>` : ''}<tr class="fin"><th>Total a pagar</th><td class="r">${v.fac ? euros2(v.fac.pagar) : hueco('lineas', '€')}</td></tr></tbody></table>`}</div>`,
  plazos: (v) => { const l = lista(v.t.plazos).map((x) => x.split('|').map((y) => y.trim())); return `<table><thead><tr><th>Pago</th><th>Fecha</th><th class="r">Importe</th><th>Estado</th></tr></thead><tbody>${(l.length ? l : [['', '', '']]).map((p, i) => `<tr><td>${i + 1}</td><td>${p[0] ? esc(p[0]) : hueco('plazos', 'Fecha')}</td><td class="r">${p[1] ? esc(p[1]) : hueco('plazos', 'Importe')}</td><td>${p[2] ? esc(p[2]) : hueco('plazos', 'Pagado o pendiente')}</td></tr>`).join('')}</tbody></table>`; },
  'datos-rectificativa': (v) => `${franja([['Fecha', v.t.rec_fechaT || hueco('rec_fecha', 'Fecha')], ['Factura que se corrige', `${val(v, 'rec_de')}<br>del ${val(v, 'rec_de_fecha')}`], ['Importe', v.rec ? euros2(v.rec.pagar) : hueco('rec_imp', 'Importe')]])}${partes(v)}<p><b>Motivo:</b> ${val(v, 'rec_motivo')}</p>`,
  'datos-encargo': (v) => filas([['Encargo n.º', num(v)], ['Fecha', v.t.pre_fechaT || hueco('pre_fecha', 'Fecha')], ['Cliente', val(v, 'cli_nombre')]]),
  'datos-cambio': (v) => filas([['Presupuesto', num(v)], ['Cliente', val(v, 'cli_nombre')], ['Fecha', v.t.cam_fechaT || hueco('cam_f', 'Fecha')]]),
  'datos-entrega': (v) => filas([['Presupuesto', num(v)], ['Cliente', `${val(v, 'cli_nombre')}, NIF ${val(v, 'cli_nif')}`], ['Estudio', `${val(v, 'yo_nombre')} (${val(v, 'yo_marca')})`], ['Fecha de entrega', v.t.ent_fechaT || hueco('ent_f', 'Fecha')]]),
  // Un recibo a un particular puede ir sin su NIF
  'texto-recibo': (v) => `<p>${val(v, 'yo_nombre')} (${val(v, 'yo_marca')}), con NIF ${val(v, 'yo_nif')}, ha recibido de <b>${val(v, 'cli_nombre')}</b>${v.t.cli_nif || (v.tipo !== 'particular' && !v.o.numero) ? `, con NIF ${val(v, 'cli_nif')}` : ''}, la cantidad de:</p>`,
  'importe-recibo': (v) => `<p class="grande">${v.fac ? euros2(v.fac.pagar) : hueco('lineas', 'Importe')}</p>`,
  'detalle-recibo': (v) => filas([['Concepto', val(v, 'concepto')], ...(v.t.fac_num ? [['Factura', esc(v.t.fac_num)]] as [string, string][] : []), ...(v.o.numero && !v.t.cob_forma ? [] : [['Forma de pago', val(v, 'cob_forma')]] as [string, string][]), ['Fecha del pago', val(v, 'cob_fecha')], ...(v.t.cob_texto ? [['Fecha del recibo', v.t.cob_fT || hueco('cob_f', 'Fecha')]] as [string, string][] : [])]),
  alcance: (v) => puntos(v.t.alcance, 5), excluye: (v) => puntos(v.t.excluye, 3), mensual: (v) => puntos(v.t.mes_incluye, 5), subencargados: (v) => puntos(v.t.dat_sub, 3),
  terceros: (v) => { const l = lista(v.t.terceros); return l.length ? `<table><thead><tr><th>Qué es</th><th>Precio aproximado</th><th>A quién se paga</th></tr></thead><tbody>${l.map((x) => { const p = x.split('|').map((y) => y.trim()); return `<tr>${[0, 1, 2].map((i) => `<td>${esc(p[i] ?? '')}</td>`).join('')}</tr>`; }).join('')}</tbody></table>` : '<p>Ninguno previsto.</p>'; },
  lineas: (v) => tabla(v.filas), totales: (v) => totales(v, v.hay ? v.tot : null, v.bruto, v.dto, v.retP ? 'Lo que pagas tú' : 'Total'),
  pagos: (v) => { const a = !v.ivaP && v.motivo === 'aparte'; return `<table><thead><tr><th>Pago</th><th>Cuándo</th><th class="r">${a ? 'Importe sin IVA' : 'Base'}</th>${v.ivaP ? '<th class="r">IVA</th>' : ''}${v.retP ? '<th class="r">Retención</th>' : ''}${a && !v.retP ? '' : '<th class="r">Pagas</th>'}</tr></thead><tbody>${v.tramos.map((t, i) => { const e = (c: number) => `<td class="r">${v.hay ? euros2(c) : ''}</td>`; return `<tr><td>${v.tramos.length > 1 ? `${i + 1}. ` : ''}${t.p} %</td><td>${t.cuando}</td>${e(t.base)}${v.ivaP ? e(t.iva) : ''}${v.retP ? e(-t.ret) : ''}${a && !v.retP ? '' : e(t.pagar)}</tr>`; }).join('')}</tbody></table>`; },
  'lineas-factura': (v) => tabla(v.fac?.l ?? []),
  'cierre-factura': (v) => `<div class="cierre">${cobro(v)}${totales(v, v.fac, v.fac?.bruto ?? 0, v.fac?.dto ?? 0, 'Total a pagar')}</div>`,
  'lineas-rectificativa': (v) => tabla(v.rec ? [{ c: `Rectificación de la factura ${v.t.rec_de ?? ''}`.trim(), q: 1, p: v.rec.base, t: v.rec.base }] : []),
  'totales-rectificativa': (v) => totales(v, v.rec, 0, 0, 'Total de la rectificación'),
  menciones: (v) => { const m = v.ivaP ? '' : v.motivo === 'otro' ? esc(v.t.iva_texto ?? '') : enLinea(MOTIVOS[v.motivo]?.mencion ?? '', v); return m ? `<p class="mencion">${m}</p>` : ''; },
  ficha: () => rayas('Nombre y apellidos, o razón social', 'Nombre comercial, si tienes', 'NIF o CIF', 'Dirección con código postal y ciudad', 'Persona que firma y su cargo'),
  ficha2: () => rayas('Persona de contacto', 'Correo para el proyecto', 'Correo para las facturas', 'Teléfono o WhatsApp'),
  firmas: (v) => firmas(firma('Por el Estudio', val(v, 'yo_nombre'), '', sellos(v)), firmaCliente(v, 'Por el Cliente')),
  'firmas-presupuesto': (v) => firmas(firma('Por el Estudio', val(v, 'yo_nombre'), '', sellos(v)), firmaCliente(v, 'Acepto el presupuesto. Firma y fecha')),
  'firma-cliente': (v) => firmas(firmaCliente(v, 'Firma del Cliente'), firma('Fecha', '')),
  'firma-estudio': (v) => firmas(firma('Firmado', val(v, 'yo_nombre'), '', sellos(v)), '<td></td>'),
  'solo-sello': (v) => { const s = sellos(v); return s && `<div class="solo-sello">${s}</div>`; },
  'hueco-firma': () => '<div class="firmas"><span class="sitio"></span></div>',
};

type Filtro = { emp: boolean; par: boolean };
const segun = (s: string, f: Filtro) => s.replace(/\{\{#(emp|par)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, k: 'emp' | 'par', t: string) => (f[k] ? t : '')).replace(/[ \t]+\n/g, '\n');
const enLinea = (s: string, v: V | null) => esc(s).replace(/\{\{v:(.+?)\}\}/g, (_, n: string) => `<span class="hueco libre">${n}</span>`).replace(/\{\{(\w+)\}\}/g, (_, k: string) => (v ? val(v, k) : '')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>');
/** Frases que desaparecen enteras cuando no hacen falta. */
const OPCIONALES = /^\{\{(cob_pendiente|rec_nota)\}\}$/;

function cuerpo(md: string, v: V | null, f: Filtro, numera = false) {
  const L = segun(md.replace('::fases', C.fases), f).split('\n'), out: string[] = [];
  let n = 0, i = 0, anexo = false;
  const es = (re: RegExp) => i < L.length && re.test(L[i]!.trim());
  while (i < L.length) {
    const s = L[i]!.trim(), op = OPCIONALES.exec(s);
    // Sin precio por hora, la frase de los extras sobra en lo que ya va al cliente
    if (!s || (op && !v?.t[op[1]!]) || (v?.o.numero && s.includes('{{hora_txt}}') && !v.t.hora_txt)) { i++; continue; }
    if (s.startsWith('::')) out.push(v ? BLOQUES[s.slice(2).trim()]!(v) : '');
    else if (s === '---') { out.push('<hr>'); anexo = true; }
    else if (s.startsWith('# ')) out.push(`<h1 class="anexo">${enLinea(s.slice(2), v)}</h1>`);
    else if (s.startsWith('## ')) out.push(`<h2>${numera && !anexo ? `${++n}. ` : ''}${enLinea(s.slice(3), v)}</h2>`);
    else if (/^(- |\d+\. |☐ )/.test(s)) {
      const ol = /^\d/.test(s), it: string[] = [];
      while (es(/^(- |\d+\. |☐ )/)) it.push(L[i++]!.trim().replace(/^(- |\d+\. )/, ''));
      out.push(`<${ol ? 'ol' : 'ul'}${it[0]!.startsWith('☐') ? ' class="marca"' : ''}>${it.map((x) => `<li>${enLinea(x, v)}</li>`).join('')}</${ol ? 'ol' : 'ul'}>`);
      continue;
    } else if (s.startsWith('|')) {
      const R: string[][] = [];
      while (es(/^\|/)) R.push(L[i++]!.trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim()));
      const [h, , ...b] = R;
      out.push(`<table>${h!.some(Boolean) ? `<thead><tr>${h!.map((x) => `<th>${enLinea(x, v)}</th>`).join('')}</tr></thead>` : ''}<tbody>${b.map((r) => `<tr>${r.map((x) => `<td>${enLinea(x, v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      continue;
    } else out.push(`<p>${enLinea(s, v)}</p>`);
    i++;
  }
  return out.join('\n');
}

const cabecera = (derecha: string) => `<header><img src="/media/marca-documentos.webp" alt="Ibraguimov Studio" width="840" height="574" decoding="sync"><p class="nombre">Ibraguimov <i>Studio</i><small>Webs, aplicaciones e inteligencia artificial</small></p><p class="contacto">${derecha}</p></header>`;
const filtro = (p: Plantilla | null, tipo: string): Filtro => (p?.emp ? { emp: true, par: false } : p?.par ? { emp: false, par: true } : tipo ? { emp: tipo !== 'particular', par: tipo === 'particular' } : { emp: true, par: true });

/** Una hoja completa. Mientras no tiene número, se ve que es un borrador. */
export function hoja(id: Tipo, d: Datos, yo: Campos, o: Opciones): string {
  const doc = DOCS.find((x) => x.id === id)!, c = calcula(d, yo), v: V = { ...c, o, doc }, con = !!regla(id).serie;
  return `<article class="doc ${id}${doc.clausulas ? ' largo' : ''}">${cabecera(`ibraguimovstudio.com<br>${val(v, 'yo_email')}<br>${val(v, 'yo_tel')}`)}<h1>${esc(doc.t)}${con ? (o.numero ? ` <span class="n">${esc(o.numero)}</span>` : ' <span class="borrador">Borrador</span>') : ''}</h1>${doc.sub && (c.t.titulo || !doc.sub.includes('titulo')) ? `<p class="sub">${enLinea(doc.sub, v)}</p>` : ''}${cuerpo(doc.md, v, filtro(doc, c.tipo), !!doc.clausulas)}${doc.sello ? '' : BLOQUES['solo-sello']!(v)}</article>`;
}
export const guia = () => `<article class="doc guia">${cabecera('Solo para ti')}<h1>Cómo cobrar, paso a paso</h1>${cuerpo(GUIA, null, { emp: true, par: true })}</article>`;

/** Mensajes para ese documento, en texto plano. Lo que falta va entre corchetes. */
export function mensajes(id: Tipo, d: Datos, yo: Campos, numero: string | null): { n: string; texto: string }[] {
  const { t, tipo } = calcula(d, yo), f = filtro(null, tipo || 'empresa');
  return MENSAJES.filter((m) => m[3].split(' ').includes(id)).map(([, n, md]) => ({ n, texto: segun(md, f)
    .replace(/\{\{(\w+)\}\}/g, (_, k: string) => { const x = k === 'fac_num' && id === 'factura' ? numero : (k === 'pre_num' && id === 'presupuesto') || (k === 'sol_num' && id === 'solicitud') ? numero : t[k]; return x ? x : k === 'trato' ? '' : `[${(HUECOS[k]?.[0] ?? k).toLowerCase()}]`; })
    .replace(/Hola ,/g, 'Hola,').replace(/(gracias|confianza|Perfecto|Claro|publicado), ?([.,!])/gi, '$1$2').replace(/\*\*/g, '') }));
}
