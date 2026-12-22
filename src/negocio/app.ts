/** Sección «Documentos» del panel. Guarda sola mientras se escribe; los números y las cuentas definitivas los pone el servidor. */
import './documento.css';
import './app.css';
import { calcula, corta, euros, euros2, falta, ibanBien, MARCAS, modoIva, MOTIVOS, nifBien, parteMarca, regla, resumen, type Campos, type Datos, type Tipo } from './cuentas';
import { APARTADOS, CLIENTE, MIS_DATOS, SUGERENCIAS, type Casilla } from './casillas';
import { esc, guia, hoja, mensajes, segundoSello } from './hojas';
import { sello } from './sello';
import { DOCS } from './textos';

interface Ficha { id: string; tipo: Tipo; numero: string | null; estado: string; cuando: string | null; origen: string | null; fac_num: string | null; nombre: string; titulo: string; fecha: string; vence: string; importe: number | null; sello: boolean; marca: string; borrado: string | null; rev: number; creado: string }
interface Todo { hoy: string; yo: Campos; documentos: Ficha[]; clientes: { id: string; datos: Campos }[]; series: Record<string, number> }
interface Abierto { id: string; rev: number; tipo: Tipo; numero: string | null; estado: string; origen: string | null; sello: boolean; marca: string; borrado: string | null; d: Datos }

let raiz: HTMLElement, fuera: () => void, T: Todo | null = null, E: Abierto | null = null, filtro = 'todos', busca = '', otro = '';
/** Documentos marcados en la lista, para eliminarlos o recuperarlos juntos. */
const elegidos = new Set<string>();
const $ = <X extends HTMLElement = HTMLElement>(s: string) => raiz.querySelector<X>(s);
const nombre = (t: Tipo) => DOCS.find((x) => x.id === t)!.n;
const esFactura = (x: { tipo: Tipo; numero: string | null }) => !!(x.numero && regla(x.tipo).fija);
/** No se puede escribir en ella: es una factura terminada o está en la papelera. */
const fija = (e: Abierto) => esFactura(e) || !!e.borrado;
const ir = (h: string) => { location.hash = h; };
const nuevoId = () => crypto.randomUUID();
const copia = (d: Datos): Datos => structuredClone(d);
const SINO = [['si', 'Con'], ['no', 'Sin']] as const;

class Aviso extends Error { constructor(public que: string, public datos: Record<string, unknown> = {}) { super(que); } }
async function pide<X>(cuerpo?: object, busqueda = ''): Promise<X> {
  let r: Response;
  try { r = await fetch(`/panel/negocio${busqueda}`, cuerpo ? { method: 'POST', body: JSON.stringify(cuerpo) } : {}); } catch { throw new Aviso('red'); }
  if (r.status === 401) { fuera(); throw new Aviso('clave'); }
  const j = await r.json().catch(() => ({})) as Record<string, unknown>;
  if (!r.ok) throw new Aviso(String(j.error ?? 'fallo'), j);
  return j as X;
}
const DICE: Record<string, string> = { red: 'No hay conexión. Lo último que has escrito no está guardado.', cambiado: 'Este documento se ha cambiado en otro aparato. Ábrelo otra vez desde la lista.', terminado: 'Esta factura ya está terminada y no se puede cambiar.', iban: 'Ese número de cuenta no es correcto. Revísalo.', clave: 'La sesión ha caducado. Vuelve a entrar.', empezada: 'Ya hay documentos con esa numeración este año.', papelera: 'Este documento está en la papelera. Recupéralo para cambiarlo.' };
const ICONO = (d: string) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const CUBO = ICONO('M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2'), VUELVE = ICONO('M4 9h10a6 6 0 0 1 0 12h-3M4 9l4-4M4 9l4 4');
const son = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
let reloj = 0;
function di(t: string, mal = false, deshacer?: () => Promise<unknown>) {
  const n = $('[data-dice]')!; n.textContent = t; n.className = `dice${mal ? ' mal' : ''}`; n.hidden = !t; clearTimeout(reloj);
  if (deshacer) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Deshacer'; b.onclick = () => { b.disabled = true; void deshacer().catch(falla); }; n.append(b); }
  if (t) reloj = window.setTimeout(() => { n.hidden = true; }, mal || deshacer ? 9000 : 3500);
}
const falla = (e: unknown) => { const a = e instanceof Aviso ? e : null; if (!a) console.error(e); di(DICE[a?.que ?? ''] ?? 'Algo ha fallado. Prueba otra vez en un momento.', true); };
const recarga = async () => { T = await pide<Todo>(); };

// ——— Lista ———
const vivos = () => T!.documentos.filter((x) => !x.borrado);
/** Lo que se pide a un cliente: una factura, o una solicitud de pago mientras no tenga la suya. */
const pideDinero = (x: { tipo: Tipo }) => x.tipo === 'factura' || x.tipo === 'solicitud', conFactura = (x: Ficha) => T!.documentos.some((y) => y.origen === x.id && y.tipo === 'factura' && y.numero);
const deben = (x: Ficha) => pideDinero(x) && x.estado === 'hecho' && resta(x) > 0 && !conFactura(x), vencida = (x: Ficha) => deben(x) && x.vence < T!.hoy, sinRespuesta = (x: Ficha) => x.tipo === 'presupuesto' && x.estado === 'hecho' && x.vence >= T!.hoy;
/** Un recibo suelto, sin factura ni solicitud detrás, también es dinero cobrado. */
const cobrada = (x: Ficha) => (pideDinero(x) && x.estado === 'cobrada' && !conFactura(x) && !!x.cuando?.startsWith(T!.hoy.slice(0, 4))) || (x.tipo === 'recibo' && !!x.numero && !x.origen && !x.fac_num && !conFactura(x) && x.fecha.startsWith(T!.hoy.slice(0, 4)));
const FILTROS: [string, string, (x: Ficha) => boolean][] = [['todos', 'Todos', () => true], ['presupuesto', 'Presupuestos', (x) => x.tipo === 'presupuesto'], ['factura', 'Facturas y solicitudes', (x) => pideDinero(x) || x.tipo === 'rectificativa'], ['recibo', 'Recibos', (x) => x.tipo === 'recibo'], ['otros', 'Contratos y otros', (x) => !regla(x.tipo).serie]];
/** Las cifras de arriba también filtran la lista. Salen solo de lo que hay apuntado en estos documentos. */
const CIFRAS: [string, string, (x: Ficha) => boolean][] = [['deben', 'Por cobrar', deben], ['vencida', 'Vencido', vencida], ['cobrada', 'Cobrado este año', cobrada], ['espera', 'Presupuestos sin respuesta', sinRespuesta]];
const dias = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/** Lo que queda por cobrar de una factura, descontando las rectificativas que salieron de ella. */
const resta = (x: Ficha) => (x.importe ?? 0) + T!.documentos.reduce((a, r) => a + (r.tipo === 'rectificativa' && r.numero && r.origen === x.id ? r.importe ?? 0 : 0), 0);
function estado(x: { tipo: Tipo; estado: string; vence: string; id?: string }): [string, string] {
  const pasa = x.vence && x.vence < T!.hoy;
  if (x.estado === 'borrador') return ['Borrador', 'gris'];
  if (x.tipo === 'presupuesto') return x.estado === 'aceptado' ? ['Aceptado', 'bien'] : x.estado === 'rechazado' ? ['No aceptado', 'gris'] : pasa ? ['Caducado', 'gris'] : ['Esperando respuesta', 'ojo'];
  if (x.tipo === 'factura') { const f = T!.documentos.find((y) => y.id === x.id); if (f && resta(f) <= 0) return ['Anulada', 'gris']; if (x.estado === 'cobrada') return ['Cobrada', 'bien']; const n = dias(x.vence, T!.hoy); return pasa ? [`Vencida hace ${n} ${n === 1 ? 'día' : 'días'}`, 'mal'] : ['Por cobrar', 'ojo']; }
  if (x.tipo === 'solicitud') { const n = dias(x.vence, T!.hoy); return x.estado === 'cobrada' ? ['Cobrada', 'bien'] : pasa ? [`Vencida hace ${son(n, 'día', 'días')}`, 'mal'] : ['Por cobrar', 'ojo']; }
  return x.estado === 'firmado' ? ['Firmado', 'bien'] : ['Terminado', 'bien'];
}
function pintaLista() {
  const D = vivos(), basura = T!.documentos.length - D.length;
  if (filtro === 'papelera' && !basura) filtro = 'todos';
  elegidos.clear();
  const sinDatos = !T!.yo.yo_nombre || !T!.yo.yo_nif || !T!.yo.yo_domicilio, sinCuenta = !T!.yo.yo_iban, enBasura = filtro === 'papelera';
  const cifras = CIFRAS.map(([k, n, f]) => { const l = D.filter(f), t = l.reduce((a, x) => a + (k === 'deben' || k === 'vencida' || k === 'cobrada' ? resta(x) : x.importe ?? 0), 0); return `<button type="button" class="cif${k === 'vencida' && l.length ? ' cif--mal' : ''}" data-filtro="${k}" aria-pressed="${filtro === k}"><small>${n}</small><b>${euros2(t)}</b><span>${son(l.length, k === 'espera' ? 'presupuesto' : 'pago', k === 'espera' ? 'presupuestos' : 'pagos')}</span></button>`; }).join('');
  raiz.querySelector('[data-vista]')!.innerHTML = `<div class="neg__cima"><h1>Documentos</h1>
<div class="crea"><button type="button" class="bt si" data-nuevo="factura">Nueva factura</button><button type="button" class="bt" data-nuevo="presupuesto">Nuevo presupuesto</button><button type="button" class="bt" data-nuevo="recibo">Nuevo recibo</button><button type="button" class="bt" data-nuevo="solicitud">Pedir un pago</button>
<select data-otro aria-label="Crear otro documento"><option value="">Contrato u otro…</option>${[...new Set(DOCS.map((x) => x.grupo))].map((g) => { const l = DOCS.filter((x) => x.grupo === g && !regla(x.id).serie); return l.length ? `<optgroup label="${g}">${l.map((x) => `<option value="${x.id}">${x.n}</option>`).join('')}</optgroup>` : ''; }).join('')}</select></div></div>
${T!.yo.alta === 'no' ? '<p class="toque">Todavía no estás de alta en Hacienda: aquí puedes preparar las facturas, pero no terminarlas. Mientras, usa «Pedir un pago» y los recibos. <a href="#guia">Qué puedes hacer</a></p>' : ''}${sinDatos || sinCuenta ? `<p class="toque">${sinDatos ? 'Faltan tus datos fiscales.' : 'Falta tu número de cuenta para que las facturas digan dónde pagarte.'} <a href="#mis-datos">Completar mis datos</a></p>` : ''}
${D.some((x) => x.numero) ? `<div class="cifs" role="group" aria-label="Resumen de cobros">${cifras}</div>` : ''}
<div class="neg__f"><div class="rango" role="group" aria-label="Qué documentos ver">${FILTROS.map(([k, n]) => `<button type="button" data-filtro="${k}" aria-pressed="${k === filtro}">${n}</button>`).join('')}</div><button type="button" class="bt bt--papelera" data-filtro="papelera" aria-pressed="${enBasura}"${basura ? '' : ' disabled'}>${CUBO}Papelera${basura ? ` (${basura})` : ''}</button><input type="search" data-busca placeholder="Buscar cliente o número" aria-label="Buscar cliente o número" value="${esc(busca)}"></div>
${enBasura ? '<p class="nota nota--b">Lo que elimines espera aquí hasta que lo borres para siempre. Una factura terminada sigue contando para Hacienda aunque esté en la papelera.</p>' : ''}<div data-filas></div><div class="lote" data-lote hidden></div>`;
  pintaFilas();
}
const enVista = () => { const s = busca.trim().toLowerCase(), f = [...FILTROS, ...CIFRAS].find((x) => x[0] === filtro)?.[2] ?? (() => true); return (filtro === 'papelera' ? T!.documentos.filter((x) => x.borrado) : vivos().filter(f)).filter((x) => !s || `${x.numero ?? ''} ${x.nombre} ${x.titulo} ${nombre(x.tipo)}`.toLowerCase().includes(s)); };
function pintaFilas() {
  const l = enVista(), enBasura = filtro === 'papelera', que = (x: Ficha) => esc(x.numero ?? `${nombre(x.tipo)} sin número`);
  for (const x of elegidos) if (!l.some((y) => y.id === x)) elegidos.delete(x);
  $('[data-filas]')!.innerHTML = l.length ? `<div class="cab-f"><label class="eli"><input type="checkbox" data-elige-todo aria-label="Elegir todos los de la lista"></label><div><span>Documento</span><span>Cliente</span><span>Fecha</span><span class="d">Importe</span><span>Estado</span></div></div><ul class="filas filas--d">${l.map((x) => { const [t, c] = estado(x); return `<li class="${elegidos.has(x.id) ? 'es-elegido' : ''}"><label class="eli"><input type="checkbox" data-elige="${x.id}"${elegidos.has(x.id) ? ' checked' : ''} aria-label="Elegir ${que(x)}"></label><a href="#documentos/${x.id}"><span class="fi__n"><b>${esc(x.numero ?? nombre(x.tipo))}</b><small>${x.numero ? nombre(x.tipo) : 'Sin número'}</small></span><span class="fi__c"><b>${esc(x.nombre || 'Sin cliente')}</b><small>${esc(x.titulo)}</small></span><span class="fi__d">${corta(x.fecha || x.creado.slice(0, 10))}</span><span class="fi__i">${x.importe === null ? '' : euros2(x.importe)}</span><span class="es es--${c}">${t}</span></a>${enBasura ? `<button type="button" class="ico" data-recupera="${x.id}" title="Recuperar" aria-label="Recuperar ${que(x)}">${VUELVE}</button>` : ''}<button type="button" class="ico ico--mal" data-quita-doc="${x.id}" title="${enBasura ? 'Eliminar para siempre' : 'Eliminar'}" aria-label="${enBasura ? 'Eliminar para siempre' : 'Eliminar'} ${que(x)}">${CUBO}</button></li>`; }).join('')}</ul>`
    : `<p class="vacio">${T!.documentos.length ? 'No hay ningún documento así.' : 'Todavía no hay documentos. Empieza por una factura o un presupuesto: escribes el cliente y el precio, y el resto ya viene puesto.'}</p>`;
  pintaLote();
}
/** La barra que sale al marcar varios. */
function pintaLote() {
  const n = elegidos.size, b = $('[data-lote]'), t = $<HTMLInputElement>('[data-elige-todo]'), l = enVista().length;
  if (t) { t.checked = n > 0 && n === l; t.indeterminate = n > 0 && n < l; }
  if (!b) return;
  b.hidden = !n;
  if (n) b.innerHTML = `<b>${son(n, 'elegido', 'elegidos')}</b>${filtro === 'papelera' ? `<button type="button" class="bt" data-recupera="">${VUELVE}Recuperar</button>` : ''}<button type="button" class="bt mal" data-quita-doc="">${CUBO}${filtro === 'papelera' ? 'Eliminar para siempre' : 'Eliminar'}</button><button type="button" class="bt li" data-suelta>Cancelar</button>`;
}

// ——— Eliminar y recuperar ———
const vuelveLista = async () => { E = null; await recarga(); if (/^#documentos\/./.test(location.hash)) ir('#documentos'); else pintaLista(); };
const recupera = async (ids: string[]) => { await pide({ accion: 'restaurar', ids }); await vuelveLista(); di(ids.length === 1 ? 'Documento recuperado.' : 'Documentos recuperados.'); };
/** Por qué una factura terminada no se puede eliminar del todo. Vacío si se puede. */
function traba(x: Ficha): string {
  const [serie = '', n] = x.numero!.split('-');
  return x.estado === 'cobrada' ? 'está marcada como cobrada' : T!.documentos.some((y) => y.origen === x.id && y.numero) ? 'hay otros documentos hechos a partir de ella' : T!.series[serie] !== Number(n) ? 'después has hecho otras y quedaría un hueco en la numeración' : '';
}
async function quita(ids: string[]) {
  const l = T!.documentos.filter((x) => ids.includes(x.id)), F = l.filter(esFactura), uno = l.length === 1 ? l[0]! : null;
  if (!l.length) return;
  const purga = async () => {
    const r = await pide<{ n: number; no: string[] }>({ accion: 'eliminar', ids }); await vuelveLista();
    if (r.no.length) di(`${son(r.n, 'eliminado', 'eliminados')}. ${r.no.join(', ')} ${r.no.length === 1 ? 'sigue' : 'siguen'} en la papelera: solo se puede eliminar la última factura, si no está cobrada ni tiene otros documentos detrás.`, true);
    else di(r.n === 1 ? 'Documento eliminado.' : `${r.n} documentos eliminados.`);
  };
  if (l.every((x) => x.borrado)) {
    if (uno && F.length && traba(uno)) { await elige('Esta factura no se puede eliminar', `<p>No se puede eliminar del todo porque ${traba(uno)}. Puede quedarse en la papelera sin molestar.</p>`, [['no', 'Entendido', 'si']]); return; }
    if (await pregunta(uno ? 'Eliminar para siempre' : `Eliminar ${l.length} documentos para siempre`, `No se podrán recuperar.${F.length ? ' Hazlo con las facturas solo si eran pruebas y no se las has enviado a nadie: su número quedará libre.' : ''}`, 'Eliminar para siempre', 'mal')) await purga();
    return;
  }
  if (uno && F.length) {
    const t = traba(uno), anulable = uno.tipo === 'factura' && resta(uno) > 0;
    const r = await elige(`Eliminar la factura ${esc(uno.numero!)}`, `<p>${t ? `No se puede eliminar del todo porque ${t}.` : '<b>¿Era una prueba?</b> Puedes eliminarla para siempre y su número queda libre para la siguiente.'}</p><p>${anulable ? '<b>¿Ya la tiene el cliente?</b> La ley obliga a conservarla. Lo correcto es anularla con una rectificativa.' : 'Si ya la tiene el cliente, la ley obliga a conservarla.'}</p>`,
      [...(t ? [] : [['prueba', 'Era una prueba: eliminar para siempre', 'mal'] as const]), ...(anulable ? [['anular', 'Anularla con una rectificativa', t ? 'si' : ''] as const] : []), ['papelera', 'Solo quitarla de la lista', ''], ['no', 'Cancelar', 'li']]);
    if (r === 'prueba') { await pide({ accion: 'borrar', ids }); await purga(); return; }
    if (r === 'anular') { if (E?.id !== uno.id) await carga(uno.id); await deriva('rectificativa', E!, { ...deRectificar(E!), rec_motivo: 'Anulación de la factura' }); return; }
    if (r !== 'papelera') return;
  } else if (l.length > 1 && !(await pregunta(`Eliminar ${l.length} documentos`, `Van a la papelera y los puedes recuperar.${F.length ? ` ${son(F.length, 'es una factura terminada: sigue', 'son facturas terminadas: siguen')} contando para Hacienda aunque no ${F.length === 1 ? 'la' : 'las'} veas en la lista.` : ''}`, 'Mover a la papelera', 'mal'))) return;
  await pide({ accion: 'borrar', ids });
  await vuelveLista();
  di(l.length === 1 ? 'Está en la papelera.' : `${l.length} documentos en la papelera.`, false, () => recupera(ids));
}

// ——— Documento nuevo, con todo lo que se puede rellenar ya puesto ———
function base(tipo: Tipo): Datos {
  const { yo, hoy } = T!, v: Campos = { cli_tipo: '' };
  const pon = (k: string, x: string) => { v[k] = yo[k] || x; };
  for (const [k, x] of [['rondas', '2'], ['garantia', '30'], ['dias_respuesta', '5'], ['dias_conformidad', '10'], ['lugar', 'Madrid'], ['fac_dias', '7'], ['pre_dias', '30'], ['hora', '']] as const) pon(k, x);
  Object.assign(v, { pre_fecha: hoy, con_fecha: hoy, fac_fecha: hoy, cob_f: hoy, cob_forma: 'Transferencia', fac_pago: 'Transferencia', rec_fecha: hoy, cam_f: hoy, cam_pago: 'con la siguiente factura', ent_f: hoy, mes_desde: hoy, respuesta: 'dos días laborables', anexos: 'si', excluye: 'Fotos y textos profesionales, salvo que aparezcan arriba\nDominio, alojamiento y correo\nMantenimiento después de la garantía', mes_incluye: 'Actualizar los programas que usa la web\nCopia de seguridad cada semana\nComprobar formularios y botones una vez al mes\nUna hora de pequeños cambios al mes' });
  if (tipo === 'factura' || tipo === 'recibo' || tipo === 'solicitud') v.fac_que = 'libre';
  if (tipo === 'solicitud' || (tipo === 'recibo' && yo.alta === 'no')) v.iva_modo = 'sin';
  return { v, lineas: [{ c: '', q: '1', p: '' }] };
}
const abre = (tipo: Tipo, d: Datos, origen: string | null = null): Abierto => ({ id: nuevoId(), rev: 0, tipo, numero: null, estado: 'borrador', origen, borrado: null, sello: (T!.yo.def_sello ?? 'si') === 'si' && !!DOCS.find((x) => x.id === tipo)!.sello, marca: tipo === 'recibo' ? 'pagado' : '', d });
/** Un documento que sale de otro: se copian cliente, trabajo y precio, y solo cambia lo que toca. */
async function deriva(tipo: Tipo, e: Abierto, cambia: Campos = {}) {
  await espera();
  const d = copia(e.d), b = base(tipo).v;
  for (const k of Object.keys(d.v)) if (k.startsWith('yo_')) delete d.v[k];
  const r = regla(tipo);
  if (r.fecha) d.v[r.fecha] = b[r.fecha] ?? '';
  if (r.num) delete d.v[r.num];
  d.v = { ...b, ...d.v, ...cambia };
  if (tipo === 'factura' && d.v.iva_motivo === 'aparte') { d.v.iva_modo = 'con'; delete d.v.iva_motivo; }
  E = abre(tipo, d, tipo === e.tipo ? null : e.id);
  toca(true);
  await espera();
  ir(`#documentos/${E.id}`);
}
const NUM_PAGO = (p: Abierto) => { const n = calcula(p.d).tramos.length, ya = T!.documentos.filter((x) => x.origen === p.id && x.tipo === 'factura' && (x.numero || !x.borrado)).length; return [Math.min(ya, n - 1), n, ya] as const; };

// ——— Guardar ———
let cola: Promise<unknown> = Promise.resolve(), tarde = 0, pendiente = false, enCola = 0;
const marca = (t: string, c = '') => { const s = $('[data-guardado]'); if (s) { s.textContent = t; s.className = `guardado ${c}`; } };
function toca(ya = false) {
  if (!E || fija(E)) return;
  pendiente = true; marca('Guardando…'); clearTimeout(tarde);
  const e = E, manda = () => { if (!pendiente || e !== E) return; pendiente = false;
    const c = { accion: 'guardar', id: e.id, tipo: e.tipo, datos: copia(e.d), sello: e.sello, marca: e.marca, origen: e.origen };
    enCola++;
    cola = cola.then(async () => { enCola--; try { e.rev = (await pide<{ rev: number }>({ ...c, rev: e.rev })).rev; if (!pendiente && !enCola) marca('Guardado', 'bien'); } catch (x) { if (x instanceof Aviso && x.que === 'red') { pendiente = true; marca('Sin guardar', 'mal'); tarde = window.setTimeout(manda, 5000); } else marca('Sin guardar', 'mal'); falla(x); } });
  };
  if (ya) manda(); else tarde = window.setTimeout(manda, 700);
}
async function espera() { if (pendiente) toca(true); await cola; if (pendiente) throw new Aviso('red'); }
/** Al terminar o salir, el cliente queda en la lista para la próxima vez. */
async function guardaCliente(e: Abierto) { if (!e.d.v.cli_nombre?.trim()) return; const datos = Object.fromEntries(CLIENTE.map((k) => [k, e.d.v[k] ?? ''])); if (!T!.clientes.some((c) => CLIENTE.every((k) => (c.datos[k] ?? '') === datos[k]))) await pide({ accion: 'cliente', datos }); }

// ——— Formulario ———
function casilla(c: Casilla, v: Campos, pre = ''): string {
  const x = v[c.k] ?? '', id = `c-${pre}${c.k}`, pie = c.p ? `<small id="${id}-p">${c.p}</small>` : '', desc = c.p ? ` aria-describedby="${id}-p"` : '', cl = `cs${c.media ? ' cs--m' : ''}`;
  if (c.t === 'lineas') return `<fieldset class="cs lins" data-c="lineas"><legend>${c.n}</legend>${E!.d.lineas.map((r, i) => `<div class="lin"><input data-l="${i}" data-q="c" value="${esc(r.c)}" placeholder="Qué es" aria-label="Concepto ${i + 1}"><input data-l="${i}" data-q="q" value="${esc(r.q)}" inputmode="decimal" aria-label="Cantidad ${i + 1}"><input data-l="${i}" data-q="p" value="${esc(r.p)}" inputmode="decimal" placeholder="€" aria-label="Precio ${i + 1}"><button type="button" data-quita="${i}" aria-label="Quitar la línea ${i + 1}">×</button></div>`).join('')}<button type="button" class="enl" data-mas>Añadir otra línea</button></fieldset>`;
  if (c.t === 'sugerencia') return `<div class="cs"><label for="${id}">${c.n}</label><select id="${id}" data-sugiere><option value="">Elige…</option>${Object.entries(SUGERENCIAS).map(([k, s]) => `<option value="${k}">${s[0]}</option>`).join('')}</select></div>`;
  let o = c.o;
  if (c.t === 'que') {
    if (!v.pre_num && !v.mes_imp && !v.cam_imp) return '';
    const k = calcula(E!.d, T!.yo);
    o = [['libre', 'Los conceptos que escribas'], ...(v.pre_num && k.tramos.length > 1 ? k.tramos.map((t, i): [string, string] => [String(i), `${t.n} del presupuesto: ${euros2(t.pagar)}`]) : []), ...(k.mes ? [['mes', 'El servicio mensual']] as [string, string][] : []), ...(k.cam ? [['cambio', 'El cambio aprobado']] as [string, string][] : [])];
  }
  // Lo que ya estaba guardado se enseña aunque no sea una de las opciones de siempre
  if (o && x && !o.some(([a]) => a === x)) o = [...o, [x, x]];
  const campo = o ? `<select id="${id}" name="${c.k}"${desc}>${o.map(([a, b]) => `<option value="${a}"${a === (x || (c.t === 'que' ? 'libre' : '')) ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`
    : c.t === 'area' ? `<textarea id="${id}" name="${c.k}" rows="4"${desc}>${esc(x)}</textarea>`
      : `<input id="${id}" name="${c.k}" value="${esc(x)}"${c.t === 'fecha' ? ' type="date"' : c.t === 'correo' ? ' type="email"' : c.t === 'tel' ? ' type="tel"' : ''}${c.t === 'numero' ? ' inputmode="decimal"' : ''}${c.de && !pre ? ' list="clientes" autocomplete="off"' : ''}${desc}>`;
  return `<div class="${cl}" data-c="${c.k}"><label for="${id}">${c.n}</label>${campo}${pie}<small class="ojo" data-ojo="${c.k}" hidden></small></div>`;
}
const aplicaRet = (v: Campos, t: Tipo) => v.cli_tipo === 'empresa' && t !== 'solicitud';
function impuestos(e: Abierto): string {
  if (!DOCS.find((x) => x.id === e.tipo)!.md.match(/::(totales|cierre-factura|cierre-solicitud|totales-rectificativa|pagos|importe-recibo)|precio/)) return '';
  const v = e.d.v, { con, motivo } = modoIva(v), esF = e.tipo === 'factura' || e.tipo === 'rectificativa', raro = !con && (motivo === 'exenta' || motivo === 'otro') && esF;
  const iva = con ? casilla({ k: 'iva_tipo', n: 'Tipo de IVA', media: 1, o: [['21', '21 %, el general'], ['10', '10 %, reducido'], ['4', '4 %, superreducido']] }, { ...v, iva_tipo: v.iva_tipo || '21' })
    : e.tipo === 'recibo' || e.tipo === 'solicitud' ? '' : casilla({ k: 'iva_motivo', n: 'Por qué va sin IVA', o: [...(motivo ? [] : [['', 'Elige…']] as [string, string][]), ...Object.entries(MOTIVOS).filter(([, m]) => !esF || m.factura).map(([k, m]): [string, string] => [k, m.n])], p: esF ? 'La ley obliga a decirlo en la factura.' : undefined }, { ...v, iva_motivo: motivo }) + (motivo === 'otro' ? casilla({ k: 'iva_texto', n: 'Texto que saldrá en el documento', p: 'Con el artículo de la ley que lo permite. Te lo dice tu gestoría.' }, v) : '');
  return `<details class="ap" open data-ap="Impuestos"><summary>Impuestos</summary><div class="cas">${iva}${aplicaRet(v, e.tipo) && motivo !== 'aparte' ? casilla({ k: 'ret', n: 'Retención de IRPF', media: 1, o: [['15', '15 %'], ['7', '7 %'], ['0', 'Sin retención']] }, { ...v, ret: v.ret || '0' }) : ''}${raro ? '<p class="toque">Una web, una aplicación o un servicio a un cliente de España lleva IVA casi siempre. Si lo quitas sin que la ley lo permita, Hacienda te lo puede pedir a ti.</p>' : ''}</div></details>`;
}
const plegados = new Set<string>(['Condiciones']);
function formulario(e: Abierto): string {
  const v = e.d.v, A = APARTADOS.filter((a) => a.en.includes(e.tipo)), libre = !v.fac_que || v.fac_que === 'libre' || (calcula(e.d).tramos.length === 1 && v.fac_que === '0');
  const pon = (a: typeof A[number]) => { const c = a.c.filter((x) => !((e.tipo === 'recibo' || pideDinero(e)) && !libre && (x.k === 'lineas' || x.k === 'dto')) && !(x.k === 'cli_contacto' && v.cli_tipo === 'particular') && !(x.k === 'pre_num' && e.tipo === 'presupuesto')); const h = c.map((x) => casilla(x, v)).join(''); return h ? `<details class="ap" data-ap="${a.n}"${plegados.has(a.n) ? '' : ' open'}><summary>${a.n}</summary><div class="cas">${h}</div></details>` : ''; };
  const i = A.findIndex((a) => ['Qué cobras', 'Trabajo y precio', 'Trabajo y pagos', 'Motivo e importe', 'Servicio mensual', 'Cambio'].includes(a.n));
  return `${A.slice(0, i + 1).map(pon).join('')}${impuestos(e)}${A.slice(i + 1).map(pon).join('')}${e.tipo === 'presupuesto' ? `<label class="ch"><input type="checkbox" data-anexos${v.anexos === 'si' ? ' checked' : ''}> Añadir las condiciones generales y la política de cambios al PDF</label>` : ''}${A.length ? '' : '<p class="vacio">Este documento ya está completo. Solo tienes que guardarlo en PDF.</p>'}
<datalist id="clientes">${T!.clientes.map((c) => `<option value="${esc(c.datos.cli_nombre ?? '')}">${esc(c.datos.cli_nif ?? '')}</option>`).join('')}</datalist>`;
}
/** Avisos que no impiden seguir. */
function ojos(e: Abierto) {
  const v = e.d.v, c = calcula(e.d, T!.yo), A: Record<string, string> = {};
  if (v.cli_nif && (v.cli_tipo === 'empresa' || v.cli_tipo === 'particular') && !nifBien(v.cli_nif)) A.cli_nif = 'Revísalo: la letra o el último número no cuadran.';
  if (v.cli_tipo === 'ue' && v.cli_nif && /^\d/.test(v.cli_nif)) A.cli_nif = 'De una empresa europea va su número de IVA, que empieza por las letras del país.';
  if ((v.fac_pago === 'Efectivo' && pideDinero(e) && (c.fac?.total ?? 0) >= 100000) || (v.cob_forma === 'Efectivo' && e.tipo === 'recibo' && (c.fac?.total ?? 0) >= 100000)) A[e.tipo === 'recibo' ? 'cob_forma' : 'fac_pago'] = 'La ley no deja pagar en efectivo 1.000 € o más a un profesional.';
  for (const n of raiz.querySelectorAll<HTMLElement>('[data-ojo]')) { const t = A[n.dataset.ojo!] ?? ''; n.textContent = t; n.hidden = !t; }
}

// ——— Vista previa y pasos siguientes ———
const anexos = (e: Abierto): Tipo[] => (e.tipo === 'presupuesto' && e.d.v.anexos === 'si' ? ['condiciones', 'politica', ...(e.d.v.cli_tipo === 'particular' ? ['particulares' as const] : [])] : []);
function pintaHojas(e: Abierto) {
  const o = { sello: e.sello, marca: e.marca, numero: e.numero };
  // Los textos citan el número del propio documento aunque todavía no esté guardado dentro
  $('[data-hojas]')!.innerHTML = [e.tipo, ...anexos(e)].map((t, i) => hoja(t, e.d, T!.yo, i ? { numero: e.numero } : o)).join('');
  const f = porRellenar(e), n = $('[data-falta]');
  if (n) n.innerHTML = e.numero || !f.length ? '' : `Falta: ${f.map(([k, q]) => `<button type="button" class="enl" data-ve="${k}">${esc(q)}</button>`).join(', ')}.`;
  ojos(e); talla();
}
/** Lo que falta: en los documentos con número, lo que exige la ley; en los demás, los huecos que se ven en la hoja. */
function porRellenar(e: Abierto): [string, string][] {
  if (regla(e.tipo).serie) return falta(e.tipo, e.d, T!.yo);
  const m = new Map<string, string>();
  for (const h of raiz.querySelectorAll<HTMLElement>('[data-hojas] .hueco[data-k]')) { const k = h.dataset.k!; if (!m.has(k) && (k.startsWith('yo_') || raiz.querySelector(`[name="${k}"],[data-c="${k}"]`))) m.set(k, h.textContent.toLowerCase()); }
  return [...m];
}
const talla = () => { const m = $('[data-mesa]'), h = $('[data-hojas]'); if (m && h) h.style.setProperty('--z', Math.min(1.05, (m.clientWidth - 2) / 794).toFixed(3)); };
const boton = (a: string, n: string, c = '') => `<button type="button" class="bt ${c}" data-haz="${a}">${n}</button>`;
function pasos(e: Abierto): string {
  const f = vivos().filter((x) => x.origen === e.id), de = vivos().find((x) => x.id === e.origen), b: string[] = [];
  if (e.borrado) return `<div class="pasos"><h2>Está en la papelera</h2><div class="pasos__b"><button type="button" class="bt si" data-recupera="${e.id}">${VUELVE}Recuperar</button><button type="button" class="bt mal" data-quita-doc="${e.id}">${CUBO}Eliminar para siempre</button></div></div>`;
  if (e.tipo === 'presupuesto' && e.numero) {
    if (e.estado !== 'aceptado') b.push(boton('aceptado', 'Lo ha aceptado', 'si'), ...(e.estado === 'rechazado' ? [] : [boton('rechazado', 'No lo ha aceptado')]));
    else { const [i, n, ya] = NUM_PAGO(e); if (ya < n) b.push(boton('factura-pago', n === 1 ? 'Hacer la factura' : `Hacer la factura del ${['primer', 'segundo', 'tercer'][i]} pago`, 'si')); b.push(`<select data-deriva aria-label="Otro documento de este trabajo"><option value="">Otro documento de este trabajo…</option>${(['contrato-proyecto', 'datos', 'cambio', 'entrega', 'contrato-mantenimiento'] as const).map((k) => `<option value="${k}">${nombre(k)}</option>`).join('')}</select>`, boton('hecho', 'Todavía no lo ha aceptado', 'li')); }
  }
  if (e.tipo === 'factura' && e.numero) { if (e.estado !== 'cobrada') b.push(boton('cobrada', 'Ya la he cobrado', 'si')); else if (!f.some((x) => x.tipo === 'recibo')) b.push(boton('recibo', 'Hacer el recibo', 'si')); b.push(boton('rectificar', 'Corregir o devolver dinero')); if (e.estado === 'cobrada') b.push(boton('hecho', 'Todavía no la he cobrado', 'li')); }
  if (e.tipo === 'solicitud' && e.numero) { if (e.estado !== 'cobrada') b.push(boton('cobrada', 'Ya la he cobrado', 'si')); else if (!f.some((x) => x.tipo === 'recibo')) b.push(boton('recibo', 'Hacer el recibo', 'si')); if (!f.some((x) => x.tipo === 'factura')) b.push(boton('factura-de', 'Preparar la factura')); if (e.estado === 'cobrada') b.push(boton('hecho', 'Todavía no la he cobrado', 'li')); }
  if (e.tipo === 'contrato-mantenimiento' && e.estado !== 'borrador') b.push(boton('factura-mes', 'Hacer la factura del mes', T!.yo.alta === 'no' ? '' : 'si'), boton('pide-mes', 'Pedir el pago del mes', T!.yo.alta === 'no' ? 'si' : ''));
  if (e.tipo === 'cambio' && e.estado !== 'borrador') b.push(boton('factura-cambio', 'Hacer la factura del cambio', 'si'));
  if (!regla(e.tipo).serie && e.estado !== 'borrador' && (e.tipo.startsWith('contrato') || ['acuerdo', 'cambio', 'entrega', 'datos'].includes(e.tipo))) b.push(e.estado === 'firmado' ? boton('hecho', 'Quitar «firmado»') : boton('firmado', 'Ya está firmado'));
  const rel = [...(de ? [de] : []), ...f];
  const fijo = esFactura(e) ? `<p class="nota">Está terminada y no se puede cambiar: así lo pide la ley. Si hay un error, usa «Corregir o devolver dinero».</p>` : '';
  return `${b.length ? `<div class="pasos"><h2>Siguiente paso</h2><div class="pasos__b">${b.join('')}</div></div>` : ''}${fijo}${rel.length ? `<div class="rel"><h2>Documentos relacionados</h2><ul>${rel.map((x) => `<li><a href="#documentos/${x.id}">${esc(x.numero ?? nombre(x.tipo))}</a> <span>${estado(x)[0]}</span></li>`).join('')}</ul></div>` : ''}`;
}
/** El mensaje que toca según cómo va el documento y los días que han pasado. */
function toque(e: Abierto): string {
  const pasan = (iso: string) => dias(iso || T!.hoy, T!.hoy), r = resumen(e.tipo, e.d, T!.yo);
  if (e.tipo === 'presupuesto') return e.estado === 'borrador' ? 'Pedir información' : e.estado === 'aceptado' ? 'Pedir los datos' : pasan(r.fecha) >= 3 ? 'Preguntar' : 'Enviar el presupuesto';
  if (e.tipo === 'solicitud') return e.estado === 'cobrada' ? 'Confirmar' : pasan(r.vence) >= 1 ? 'Recordar' : 'Enviar la solicitud';
  if (e.tipo !== 'factura') return '';
  const n = pasan(r.vence);
  return e.estado === 'borrador' ? 'Pedir los datos' : e.estado === 'cobrada' ? 'Confirmar' : n >= 15 ? 'Último aviso' : n >= 7 ? 'Segundo' : n >= 1 ? 'Recordar' : 'Enviar la factura';
}
function bloqueMensajes(e: Abierto): string {
  const m = mensajes(e.tipo, e.d, T!.yo, e.numero), cual = Math.max(0, m.findIndex((x) => x.n.startsWith(toque(e))));
  if (!m.length) return '';
  return `<details class="ap" data-ap="Mensajes"${fija(e) || e.numero ? ' open' : ''}><summary>Mensaje para el cliente</summary><div class="msj"><label for="cual-m">Qué quieres decirle</label><select id="cual-m" data-cualm>${m.map((x, i) => `<option value="${i}"${i === cual ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</select><pre data-texto>${esc(m[cual]!.texto)}</pre><div class="msj__b">${boton('copiar', 'Copiar')}<a class="bt" target="_blank" rel="noopener" data-wa>Abrir en WhatsApp</a><a class="bt" data-mail>Abrir en el correo</a></div><small>Adjunta tú el PDF antes de enviarlo.</small></div></details>`;
}
function enlacesMensaje(e: Abierto) {
  const t = $('[data-texto]')?.textContent ?? '', tel = (e.d.v.cli_tel ?? '').replace(/\D/g, '').replace(/^00/, ''), n = tel.length === 9 ? `34${tel}` : tel, wa = $<HTMLAnchorElement>('[data-wa]'), ma = $<HTMLAnchorElement>('[data-mail]');
  if (!wa || !ma) return;
  wa.hidden = n.length < 10; wa.href = `https://wa.me/${n}?text=${encodeURIComponent(t)}`;
  ma.hidden = !e.d.v.cli_email; ma.href = `mailto:${encodeURIComponent(e.d.v.cli_email ?? '')}?subject=${encodeURIComponent(`${nombre(e.tipo)}${e.numero ? ` ${e.numero}` : ''} de Ibraguimov Studio`)}&body=${encodeURIComponent(t)}`;
}
// ——— Sellos ———
/** El que suele tocar: en un recibo «Pagado», en un presupuesto aceptado «Aceptado»… */
const sueleSer = (e: Abierto) => (e.tipo === 'recibo' || e.estado === 'cobrada' ? 'pagado' : e.estado === 'aceptado' ? 'aceptado' : e.tipo === 'entrega' ? 'entregado' : 'recibido');
function bloqueSellos(e: Abierto): string {
  const nif = (fija(e) ? e.d.v.yo_nif : '') || T!.yo.yo_nif || '', [k, f] = parteMarca(e.marca), dia = f || (e.tipo === 'recibo' && !e.d.v.cob_texto?.trim() ? e.d.v.cob_f ?? '' : ''), carta = (que: string, on: boolean, svg: string, n: string) => `<button type="button" class="sel__c" data-pon="${que}" aria-pressed="${on}"><span>${svg}</span><b>${n}</b><small>${on ? 'Puesto' : 'Pulsa para ponerlo'}</small></button>`;
  return `<div class="sel">${carta('estudio', e.sello, sello(nif), 'Sello del estudio')}${carta('segundo', !!k, segundoSello(e.marca || `${sueleSer(e)}:${T!.hoy}`, nif, dia), `Sello «${MARCAS[k || sueleSer(e)]!.n}»`)}</div>
<div class="cas"><div class="cs cs--m"><label for="m-que">Qué pone el segundo</label><select id="m-que" data-marca><option value="">Ninguno</option>${Object.entries(MARCAS).map(([a, m]) => `<option value="${a}"${a === k ? ' selected' : ''}>${m.n}</option>`).join('')}</select></div><div class="cs cs--m"><label for="m-dia">Fecha del sello</label><input id="m-dia" type="date" data-marca-dia value="${esc(dia)}"${k ? '' : ' disabled'}></div></div>
<p class="sel__p">${e.sello && k ? 'Salen los dos en el documento.' : e.sello || k ? 'Sale uno. Puedes poner los dos.' : 'El documento sale sin sellos.'}${k === 'pagado' && e.tipo === 'factura' && e.estado !== 'cobrada' ? ' <b>Esta factura sigue como pendiente de cobro.</b> Si ya la has cobrado, márcalo en «Siguiente paso».' : ''}</p>`;
}
function cambiaSellos(e: Abierto) {
  if (fija(e)) void pide({ accion: 'sello', id: e.id, sello: e.sello, marca: e.marca }).then(() => marca('Guardado', 'bien')).catch(falla); else toca();
  const a = (document.activeElement as HTMLElement | null), id = a?.id, q = a?.dataset.pon;
  $('[data-sellos]')!.innerHTML = bloqueSellos(e);
  (q ? $(`[data-pon="${q}"]`) : id ? document.getElementById(id) : null)?.focus({ preventScroll: true });
  pintaHojas(e);
}
function pintaEditor() {
  const e = E!, [t, c] = estado({ id: e.id, tipo: e.tipo, estado: e.estado, vence: resumen(e.tipo, e.d, T!.yo).vence }), { con } = modoIva(e.d.v), hayIva = !!impuestos(e) && !fija(e), num = !!regla(e.tipo).serie;
  const inter = (n: string, k: string, on: boolean) => `<div class="inter" role="group" aria-label="${n}">${SINO.map(([x, y]) => `<button type="button" data-${k}="${x}" aria-pressed="${(x === 'si') === on}">${y} ${n}</button>`).join('')}</div>`;
  raiz.querySelector('[data-vista]')!.innerHTML = `<div class="ed__b"><a class="vuelve" href="#documentos">Volver</a><h1>${esc(nombre(e.tipo))}${e.numero ? ` ${esc(e.numero)}` : ''}</h1><span class="es es--${c}">${t}</span><span class="guardado" data-guardado role="status"></span>
<div class="ed__i">${hayIva ? inter('IVA', 'iva', con) : ''}<button type="button" class="bt bt--quita" data-quita-doc="${e.id}">${CUBO}Eliminar</button>${e.borrado ? '' : num && !e.numero ? boton('terminar', 'Terminar y guardar en PDF', 'si') : boton('pdf', 'Guardar en PDF', 'si')}</div></div>
<div class="ed"><form class="ed__l" autocomplete="off" novalidate>${pasos(e)}${e.borrado ? '' : `<details class="ap ap--sel" data-ap="Sellos"${plegados.has('Sellos') ? '' : ' open'}><summary>Sellos</summary><div data-sellos>${bloqueSellos(e)}</div></details>`}${fija(e) ? '' : `<p class="falta" data-falta></p>${formulario(e)}`}${e.borrado ? '' : bloqueMensajes(e)}<div class="pie">${boton('duplicar', 'Hacer una copia', 'li')}</div></form>
<div class="ed__m" data-mesa><div class="hojas" data-hojas></div></div></div>`;
  pintaHojas(e); enlacesMensaje(e);
}
/** Vuelve a dibujar el formulario sin perder el sitio en el que se estaba escribiendo. */
function rehaz() { const a = document.activeElement as HTMLInputElement | null, id = a?.id, l = $('.ed__l')?.scrollTop ?? 0, y = scrollY; pintaEditor(); if (id) document.getElementById(id)?.focus({ preventScroll: true }); const n = $('.ed__l'); if (n) n.scrollTop = l; scrollTo(0, y); }

function imprime(e: Abierto) {
  const antes = document.title;
  document.title = [`${nombre(e.tipo)}${e.numero ? ` ${e.numero}` : ''}`, e.d.v.cli_nombre].filter(Boolean).join(' - ').replace(/[\\/:*?"<>|]/g, ' ').trim();
  window.print();
  document.title = antes;
}
async function termina(e: Abierto) {
  const f = falta(e.tipo, e.d, T!.yo);
  if (f.length) { di(`Antes falta: ${f.map((x) => x[1]).join(', ')}.`, true); ve(f[0]![0]); return; }
  if (regla(e.tipo).fija && !(await pregunta('Vas a terminar la factura', `Se le pone el siguiente número y después ya no se puede cambiar. Son ${euros2(resumen(e.tipo, e.d, T!.yo).importe ?? 0)} para ${e.d.v.cli_nombre}`, 'Terminar la factura'))) return;
  if (!e.rev) toca(true);
  await espera();
  try { const r = await pide<{ numero: string; rev: number }>({ accion: 'terminar', id: e.id, rev: e.rev }); e.numero = r.numero; } catch (x) {
    if (x instanceof Aviso && x.que === 'fecha') { di(`Revisa la fecha: tiene que ser ${x.datos.desde ? `entre el ${corta(String(x.datos.desde))}, que es la de tu última factura, y hoy` : 'hoy o anterior'}.`, true); ve(regla(e.tipo).fecha); return; }
    if (x instanceof Aviso && x.que === 'falta') { di(`Antes falta: ${(x.datos.falta as [string, string][]).map((y) => y[1]).join(', ')}.`, true); return; }
    throw x;
  }
  await guardaCliente(e); await recarga(); await carga(e.id); pintaEditor(); imprime(E!);
}
function ve(k: string) { const n = k === 'lineas' ? $('[data-l="0"][data-q="p"]') : raiz.querySelector<HTMLElement>(`[name="${k}"]`); if (k.startsWith('yo_')) { ir('#mis-datos'); return; } n?.closest('details')?.setAttribute('open', ''); n?.focus(); n?.scrollIntoView({ block: 'center' }); }
/** Pregunta con varias salidas. `cuerpo` ya viene escapado. Cerrar con Esc es decir que no. */
function elige(t: string, cuerpo: string, botones: readonly (readonly [valor: string, texto: string, clase: string])[]): Promise<string> {
  const m = $<HTMLDialogElement>('[data-pregunta]')!;
  m.innerHTML = `<form method="dialog"><h2>${t}</h2>${cuerpo}<div${botones.length > 2 ? ' class="apila"' : ''}>${botones.map(([v, n, c]) => `<button class="bt ${c}" value="${v}">${esc(n)}</button>`).join('')}</div></form>`;
  m.returnValue = 'no'; m.showModal();
  return new Promise((r) => m.addEventListener('close', () => r(m.returnValue || 'no'), { once: true }));
}
const pregunta = async (t: string, d: string, si: string, c = 'si') => (await elige(esc(t), `<p>${esc(d)}</p>`, [['no', c === 'mal' ? 'Cancelar' : 'Todavía no', ''], ['si', si, c]])) === 'si';
async function carga(id: string) {
  const d = await pide<{ id: string; tipo: Tipo; numero: string | null; estado: string; sello: boolean; marca: string; borrado: string | null; rev: number; datos: Datos }>(undefined, `?id=${encodeURIComponent(id)}`);
  E = { id: d.id, rev: d.rev, tipo: d.tipo, numero: d.numero, estado: d.estado, sello: d.sello, marca: d.marca, borrado: d.borrado, origen: T!.documentos.find((x) => x.id === id)?.origen ?? null, d: d.datos };
}
const deRectificar = (e: Abierto): Campos => ({ rec_de: e.numero!, rec_de_f: e.d.v.fac_fecha ?? '', rec_imp: euros(calcula(e.d).fac?.base ?? 0).replace(' €', ''), rec_motivo: '' });
/** Eliminar el que está abierto: si nunca se guardó, basta con salir. */
async function quitaAbierto(e: Abierto) { clearTimeout(tarde); if (pendiente && e.rev) toca(true); pendiente = false; await cola; if (e.rev) { await recarga(); await quita([e.id]); } else { E = null; ir('#documentos'); } }
async function haz(a: string) {
  const e = E!;
  if (a === 'pdf') {
    const f = e.numero ? [] : porRellenar(e);
    if (f.length && !(await pregunta('Quedan huecos', `Falta: ${f.map((x) => x[1]).join(', ')}. Si sigues, saldrán como líneas para rellenar a mano.`, 'Guardar así'))) return;
    if (!e.rev && e.d.v.cli_nombre) toca(true);
    await espera();
    if (!regla(e.tipo).serie && e.rev && e.estado === 'borrador') { await pide({ accion: 'estado', id: e.id, estado: 'hecho' }); e.estado = 'hecho'; await guardaCliente(e); await recarga(); pintaEditor(); }
    imprime(e);
    return;
  }
  if (a === 'terminar') return termina(e);
  if (a === 'copiar') { const p = $('[data-texto]')!; try { await navigator.clipboard.writeText(p.textContent ?? ''); di('Mensaje copiado.'); } catch { getSelection()?.selectAllChildren(p); di('Está seleccionado: pulsa Ctrl y C.'); } return; }
  if (a === 'factura-pago') { const [i] = NUM_PAGO(e); return deriva('factura', e, { fac_que: String(i), pre_num: e.numero! }); }
  if (a === 'factura-mes' || a === 'factura-cambio') return deriva('factura', e, { fac_que: a === 'factura-mes' ? 'mes' : 'cambio' });
  if (a === 'pide-mes') return deriva('solicitud', e, { fac_que: 'mes' });
  if (a === 'factura-de') return deriva('factura', e, { ret: aplicaRet(e.d.v, 'factura') ? T!.yo.def_ret || '15' : '0' });
  if (a === 'recibo') return deriva('recibo', e, { fac_num: e.tipo === 'factura' ? e.numero! : '', cob_nota: '', cob_f: T!.documentos.find((x) => x.id === e.id)?.cuando ?? T!.hoy, cob_forma: ['Transferencia', 'Bizum', 'Tarjeta', 'Efectivo'].includes(e.d.v.fac_pago ?? '') ? e.d.v.fac_pago! : 'Transferencia' });
  if (a === 'rectificar') return deriva('rectificativa', e, deRectificar(e));
  if (a === 'duplicar') { await deriva(e.tipo, e, { ...(e.tipo === 'recibo' ? { fac_num: '' } : {}), ...(e.tipo === 'factura' ? { fac_op: '' } : {}) }); di('Es una copia nueva, sin número.'); return; }
  await espera();
  await pide({ accion: 'estado', id: e.id, estado: a }); e.estado = a; await recarga(); pintaEditor();
}

// ——— Clientes y mis datos ———
function pintaClientes(cual?: string) {
  const c = T!.clientes, x = c.find((y) => y.id === cual), nuevo = cual === 'nuevo', A = APARTADOS[0]!;
  raiz.querySelector('[data-vista]')!.innerHTML = `<div class="neg__cima"><div><h1>Clientes</h1><p>Se guardan solos al terminar un documento.</p></div><div class="crea"><a class="bt si" href="#clientes/nuevo">Nuevo cliente</a></div></div>
${x || nuevo ? `<form class="caja" data-cliente="${x?.id ?? ''}"><h2>${x ? esc(x.datos.cli_nombre ?? '') : 'Cliente nuevo'}</h2><div class="cas">${A.c.map((k) => casilla({ ...k, p: undefined }, x?.datos ?? {}, 'f-')).join('')}</div><div class="pie"><button class="bt si">Guardar</button><a class="bt" href="#clientes">Cerrar</a>${x ? `<button type="button" class="bt li" data-borra-cliente="${x.id}">Eliminar</button>` : ''}</div></form>` : ''}
${c.length ? `<ul class="filas filas--c">${c.map((y) => `<li><a href="#clientes/${y.id}"><span class="fi__c"><b>${esc(y.datos.cli_nombre ?? '')}</b><small>${esc([y.datos.cli_nif, y.datos.cli_email, y.datos.cli_tel].filter(Boolean).join(' · '))}</small></span></a><button type="button" class="bt" data-para="${y.id}">Nueva factura</button><button type="button" class="ico ico--mal" data-borra-cliente="${y.id}" title="Eliminar" aria-label="Eliminar a ${esc(y.datos.cli_nombre ?? '')}">${CUBO}</button></li>`).join('')}</ul>` : '<p class="vacio">Todavía no hay clientes guardados.</p>'}`;
}
function pintaAjustes() {
  const yo: Campos = { alta: 'si', def_ret: '15', def_sello: 'si', lugar: 'Madrid', fac_dias: '7', pre_dias: '30', rondas: '2', garantia: '30', ...T!.yo }, an = T!.hoy.slice(0, 4);
  const sig = (l: string) => `${l}${an}-${String((T!.series[`${l}${an}`] ?? 0) + 1).padStart(3, '0')}`, usada = (l: string) => T!.documentos.some((x) => x.numero?.startsWith(`${l}${an}-`));
  raiz.querySelector('[data-vista]')!.innerHTML = `<div class="neg__cima"><div><h1>Mis datos</h1><p>Se ponen solos en cada documento nuevo.</p></div></div>
<div class="dosc"><form class="caja" data-ajustes>${MIS_DATOS.map((a) => `<h2>${a.n}</h2><div class="cas">${a.c.map((k) => casilla(k, yo, 'y-')).join('')}</div>`).join('')}<div class="pie"><button class="bt si">Guardar mis datos</button></div></form>
<div><section class="caja caja--sello"><h2>Tus sellos</h2><div class="papel">${sello(yo.yo_nif ?? '')}${segundoSello(`recibido:${T!.hoy}`, yo.yo_nif)}${segundoSello(`pagado:${T!.hoy}`, yo.yo_nif)}</div><p>En cada documento eliges uno, los dos o ninguno, en el apartado «Sellos». El segundo puede decir ${Object.values(MARCAS).map((m) => m.n.toLowerCase()).join(', ').replace(/, (?=[^,]*$)/, ' o ')}, con su fecha.</p></section>
<section class="caja"><h2>Numeración de ${an}</h2><dl class="series">${([['F', 'Próxima factura'], ['P', 'Próximo presupuesto'], ['C', 'Próximo recibo'], ['S', 'Próxima solicitud de pago'], ['R', 'Próxima rectificativa']] as const).map(([l, n]) => `<div><dt>${n}</dt><dd>${sig(l)}</dd></div>`).join('')}</dl>${usada('F') ? '' : `<form data-serie><label for="ult">Si ya has hecho facturas este año fuera del panel, ¿cuántas?</label><div class="fila2"><input id="ult" inputmode="numeric" value="${T!.series[`F${an}`] ?? 0}"><button class="bt">Guardar</button></div></form>`}</section>
<section class="caja"><h2>Copia de seguridad</h2><p>Un archivo con todos tus clientes y documentos. Descárgalo cada trimestre.</p><button type="button" class="bt" data-copia>Descargar copia</button></section></div></div>`;
}

// ——— Qué se ve según la dirección ———
export async function muestra(hash: string) {
  const [, seccion = 'documentos', cual] = /^#?([\w-]*)\/?([\w-]*)/.exec(hash) ?? [];
  try {
    if (E && cual !== E.id) { const e = E; await espera(); if (e.rev && !fija(e)) await guardaCliente(e); E = null; }
    if (!T || !E) await recarga();
    document.body.classList.toggle('con-hojas', (seccion === 'documentos' && !!cual) || seccion === 'guia');
    document.body.classList.toggle('con-editor', seccion === 'documentos' && !!cual);
    for (const a of raiz.querySelectorAll('[data-sub] a')) a.setAttribute('aria-current', String(a.getAttribute('href') === `#${seccion}`));
    if (seccion === 'clientes') pintaClientes(cual);
    else if (seccion === 'mis-datos') pintaAjustes();
    else if (seccion === 'guia') { raiz.querySelector('[data-vista]')!.innerHTML = `<div class="ed__m ed__m--solo" data-mesa><div class="hojas" data-hojas>${guia()}</div></div>`; talla(); }
    else if (cual) { if (E?.id !== cual) await carga(cual); else await recarga(); pintaEditor(); } else pintaLista();
    if (otro !== hash) { scrollTo(0, 0); otro = hash; if ($('.dice.mal')) di(''); }
  } catch (x) { falla(x); if (x instanceof Aviso && x.que === 'no está') { E = null; ir('#documentos'); } }
}
/** No se guarda hasta que se escribe algo: abrir y salir no deja un borrador vacío. */
function nuevo(tipo: Tipo, v: Campos = {}) {
  const d = base(tipo);
  Object.assign(d.v, v);
  if (aplicaRet(d.v, tipo)) d.v.ret = T!.yo.def_ret || '15';
  E = abre(tipo, d);
  ir(`#documentos/${E.id}`);
}

export function monta(donde: HTMLElement, alSalir: () => void) {
  raiz = donde; fuera = alSalir;
  raiz.innerHTML = `<nav class="secc" data-sub aria-label="Documentos del negocio"><a href="#documentos">Documentos</a><a href="#clientes">Clientes</a><a href="#mis-datos">Mis datos</a><a href="#guia">Cómo cobrar</a></nav><div data-vista></div><p class="dice" data-dice role="status" hidden></p><dialog class="pregunta" data-pregunta></dialog>`;
  raiz.addEventListener('input', (ev) => {
    const t = ev.target as HTMLInputElement;
    if (t.matches('[data-busca]')) { busca = t.value; pintaFilas(); return; }
    if (!E || !t.closest('.ed__l') || t.closest('[data-sellos]')) return;
    const v = E.d.v;
    if (t.dataset.l) E.d.lineas[Number(t.dataset.l)]![t.dataset.q as 'c' | 'q' | 'p'] = t.value;
    else if (t.matches('[data-anexos]')) v.anexos = t.checked ? 'si' : 'no';
    else if (t.name) v[t.name] = t.value;
    else return;
    if (t.name === 'cli_nombre') {
      const c = T!.clientes.find((x) => x.datos.cli_nombre?.toLowerCase() === t.value.trim().toLowerCase());
      if (c) { for (const k of CLIENTE) v[k] = c.datos[k] ?? ''; delete v.iva_modo; delete v.iva_motivo; v.ret = aplicaRet(v, E.tipo) ? T!.yo.def_ret || '15' : '0'; if (E.tipo === 'solicitud') v.iva_modo = 'sin'; toca(); rehaz(); return; }
    }
    if (t.name === 'cli_tipo') { delete v.iva_modo; delete v.iva_motivo; v.ret = aplicaRet(v, E.tipo) ? T!.yo.def_ret || '15' : '0'; if (E.tipo === 'solicitud') v.iva_modo = 'sin'; }
    toca();
    if (['cli_tipo', 'iva_motivo', 'fac_que'].includes(t.name)) rehaz(); else pintaHojas(E);
  });
  raiz.addEventListener('change', (ev) => {
    const t = ev.target as HTMLSelectElement;
    if (t.dataset.elige) { elegidos[(t as unknown as HTMLInputElement).checked ? 'add' : 'delete'](t.dataset.elige); t.closest('li')!.classList.toggle('es-elegido', elegidos.has(t.dataset.elige)); pintaLote(); }
    if (t.matches('[data-elige-todo]')) { const on = (t as unknown as HTMLInputElement).checked; elegidos.clear(); if (on) for (const x of enVista()) elegidos.add(x.id); pintaFilas(); $('[data-elige-todo]')?.focus({ preventScroll: true }); }
    if (E && t.matches('[data-marca]')) { const [, f] = parteMarca(E.marca); E.marca = t.value && (f || E.tipo === 'recibo' ? `${t.value}${f ? `:${f}` : ''}` : `${t.value}:${T!.hoy}`); cambiaSellos(E); }
    if (E && t.matches('[data-marca-dia]')) { const [k] = parteMarca(E.marca); E.marca = /^20\d\d-/.test(t.value) ? `${k}:${t.value}` : k; cambiaSellos(E); }
    if (t.matches('[data-otro]') && t.value) nuevo(t.value as Tipo);
    if (t.matches('[data-deriva]') && t.value && E) void deriva(t.value as Tipo, E, E.numero ? { pre_num: E.numero } : {}).catch(falla);
    if (t.matches('[data-sugiere]') && E && SUGERENCIAS[t.value]) { const [n, a] = SUGERENCIAS[t.value]!; E.d.v.titulo = n; E.d.v.alcance = a; if (!E.d.lineas[0]!.c || Object.values(SUGERENCIAS).some((s) => s[0] === E!.d.lineas[0]!.c)) E.d.lineas[0]!.c = n; toca(); rehaz(); }
    if (t.matches('[data-cualm]') && E) { $('[data-texto]')!.textContent = mensajes(E.tipo, E.d, T!.yo, E.numero)[Number(t.value)]!.texto; enlacesMensaje(E); }
  });
  raiz.addEventListener('toggle', (ev) => { const d = ev.target as HTMLDetailsElement, n = d.dataset?.ap; if (n) plegados[d.open ? 'delete' : 'add'](n); if (n === 'Mensajes' && d.open && E) { const s = $<HTMLSelectElement>('[data-cualm]')!; $('[data-texto]')!.textContent = mensajes(E.tipo, E.d, T!.yo, E.numero)[Number(s.value)]!.texto; enlacesMensaje(E); } }, true);
  raiz.addEventListener('click', (ev) => {
    const t = (ev.target as Element).closest<HTMLElement>('button, .hueco');
    if (!t) return;
    const s = t.dataset;
    const corre = (p: Promise<unknown>) => { (t as HTMLButtonElement).disabled = true; void p.catch(falla).finally(() => { (t as HTMLButtonElement).disabled = false; }); };
    if (t.classList.contains('hueco')) { if (s.k && E && !fija(E)) ve(s.k); return; }
    if (s.nuevo) nuevo(s.nuevo as Tipo);
    else if (s.filtro) { filtro = s.filtro; pintaLista(); }
    else if (s.para) { const c = T!.clientes.find((x) => x.id === s.para); nuevo('factura', { ...c?.datos }); }
    else if (s.haz) corre(haz(s.haz));
    else if (s.ve) ve(s.ve);
    else if (s.pon && E) { if (s.pon === 'estudio') E.sello = !E.sello; else E.marca = E.marca ? '' : E.tipo === 'recibo' ? 'pagado' : `${sueleSer(E)}:${T!.hoy}`; cambiaSellos(E); }
    else if (s.quitaDoc !== undefined) corre(E && s.quitaDoc === E.id ? quitaAbierto(E) : quita(s.quitaDoc ? [s.quitaDoc] : [...elegidos]));
    else if (s.recupera !== undefined) corre(recupera(s.recupera ? [s.recupera] : [...elegidos]));
    else if ('suelta' in s) { elegidos.clear(); pintaFilas(); }
    else if (s.iva && E) { E.d.v.iva_modo = s.iva === 'si' ? 'con' : 'sin'; delete E.d.v.iva_motivo; if (s.iva === 'no' && !modoIva(E.d.v).motivo && !['factura', 'rectificativa', 'solicitud'].includes(E.tipo)) E.d.v.iva_motivo = E.tipo === 'recibo' ? 'otro' : 'aparte'; toca(); rehaz(); if (s.iva === 'no' && !modoIva(E.d.v).motivo) ve('iva_motivo'); }
    else if ('mas' in s && E) { E.d.lineas.push({ c: '', q: '1', p: '' }); rehaz(); $(`[data-l="${E.d.lineas.length - 1}"][data-q="c"]`)?.focus(); }
    else if (s.quita && E) { E.d.lineas.splice(Number(s.quita), 1); if (!E.d.lineas.length) E.d.lineas.push({ c: '', q: '1', p: '' }); toca(); rehaz(); }
    else if ('borraCliente' in s) corre((async () => { if (!(await pregunta('Eliminar este cliente', 'Se quita de tu lista de clientes. Sus documentos no se eliminan.', 'Eliminar', 'mal'))) return; await pide({ accion: 'borrar-cliente', ids: [s.borraCliente!] }); await recarga(); if (location.hash === '#clientes') pintaClientes(); else ir('#clientes'); di('Cliente eliminado.'); })());
    else if ('copia' in s) corre((async () => { const j = await pide<Todo>(undefined, '?copia=1'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(j, null, 1)], { type: 'application/json' })); a.download = `copia-documentos-${T!.hoy}.json`; a.click(); URL.revokeObjectURL(a.href); })());
  });
  raiz.addEventListener('submit', (ev) => {
    const f = ev.target as HTMLFormElement;
    if (f.method === 'dialog') return;
    ev.preventDefault();
    const datos = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, String(x).trim()]));
    void (async () => {
      if ('cliente' in f.dataset) { if (!datos.cli_nombre) { di('Escribe al menos el nombre.', true); return; } const r = await pide<{ id: string }>({ accion: 'cliente', ...(f.dataset.cliente ? { id: f.dataset.cliente } : {}), datos }); await recarga(); di('Cliente guardado.'); if (location.hash === `#clientes/${r.id}`) pintaClientes(r.id); else ir(`#clientes/${r.id}`); }
      if ('ajustes' in f.dataset) { if (datos.yo_iban && !ibanBien(datos.yo_iban)) throw new Aviso('iban'); if (datos.yo_iban) datos.yo_iban = datos.yo_iban.replace(/\s/g, '').toUpperCase().replace(/(.{4})(?=.)/g, '$1 '); await pide({ accion: 'ajustes', datos }); await recarga(); pintaAjustes(); di('Tus datos están guardados.'); }
      if ('serie' in f.dataset) { const n = Number(f.querySelector('input')!.value); if (!Number.isInteger(n) || n < 0) { di('Escribe un número entero.', true); return; } await pide({ accion: 'serie', letra: 'F', ultimo: n }); await recarga(); pintaAjustes(); di('Numeración guardada.'); }
    })().catch(falla);
  });
  addEventListener('resize', talla);
  addEventListener('beforeunload', (ev) => { if (pendiente) ev.preventDefault(); });
}
