/**
 * Pestaña «Campañas»: descuentos de temporada (Rebajas, Verano, Black Friday, Navidad…) para DNI Directos y DNI Growth.
 * Se prepara como borrador, se ve el precio final de cada plan y solo cambia precios de verdad al pulsar «Encender».
 * Empieza y termina sola por fecha. DNI Gym es gratis: no lleva descuentos.
 */
import { PLANTILLAS, conPct, fechas, pctDirectos, pctGrowth, type Plantilla } from './campanas';
import { empty, h, type Kid } from './panel-piezas';

interface PlanD { id: string; label: string; floor: number; monthly: { list: number; base: number; maxPct: number }; yearly: { list: number; base: number; maxPct: number } }
interface PlanG { id: string; label: string; mes: number; ano: number }
interface Limites { directos: { founderOpen: boolean; catalog: PlanD[] } | null; growth: { tope: number; planes: PlanG[] } | null }
interface Campana { id: string; plantilla: string; nombre: string; titular: string; empieza: number; termina: number; apps: { directos?: number; growth?: number }; encendida: boolean; cambiada: string }
interface Datos { campanas: Campana[]; limites: Limites | null; enApps: Record<string, { id: string; enabled: number }[] | null> | null; registro: { cuando: string; que: string; detalle: string }[]; ahora: number }

const euro = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
const hoy = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
const fechaLarga = (ms: number) => new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'long', year: 'numeric' }).format(ms);
const isoMadrid = (ms: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(ms);
const ERR: Record<string, string> = {
  fechas: 'Las fechas no cuadran: el final tiene que ir después del principio y la campaña no puede durar más de 45 días.',
  pasada: 'Esas fechas ya han pasado.', encendida: 'Está encendida: apágala antes de cambiarla o borrarla.',
  solapa: 'Coincide en fechas con otra campaña encendida. Apaga la otra o cambia las fechas.', apps: 'No se ha podido hablar con las aplicaciones. No ha cambiado nada; prueba otra vez en un momento.',
  datos: 'Falta algo en el formulario.', fallo: 'Algo ha fallado. No ha cambiado nada.',
};

let pide = 0;
async function manda(body: unknown): Promise<{ ok?: boolean; error?: string; con?: string }> {
  const r = await fetch('/panel/campanas', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  if (!r) return { error: 'apps' };
  return r.json().catch(() => ({ error: 'fallo' })) as Promise<{ ok?: boolean; error?: string; con?: string }>;
}

/** Tabla de precios con la campaña: lo que pagaría un cliente nuevo en su primer pago. */
function precios(l: Limites | null, pD: number, pG: number): HTMLElement {
  const filas: Kid[] = [];
  const fila = (app: string, plan: string, ahora: number, pct: number, nota: string) => h('tr', {},
    h('th', { scope: 'row' }, app, h('small', {}, plan)), h('td', {}, euro(ahora)), h('td', { class: pct ? 'si' : '' }, pct ? `−${pct} %` : '—'),
    h('td', { class: pct ? 'si' : '' }, euro(conPct(ahora, pct))), h('td', {}, h('small', {}, nota)));
  if (l?.directos) for (const p of l.directos.catalog) for (const [k, t] of [['monthly', 'mensual'], ['yearly', 'anual, al mes']] as const) {
    const pct = pctDirectos(pD, p[k].base, p.floor);
    filas.push(fila('DNI Directos', `${p.label} · ${t}`, p[k].base, pct, pD > pct ? (pct ? `Recortado a −${pct} %: no baja de ${euro(p.floor)}, el precio mínimo` : `Ya es el precio mínimo (${euro(p.floor)}): no se rebaja`) : 'IVA incluido'));
  }
  if (l?.growth) for (const p of l.growth.planes) for (const [v, t] of [[p.mes, 'mensual'], [Math.round((p.ano / 12) * 100) / 100, 'anual, al mes']] as const) {
    const pct = pctGrowth(pG, v);
    filas.push(fila('DNI Growth', `${p.label} · ${t}`, v, pct, pG > 50 ? 'Tope del 50 %' : 'IVA aparte'));
  }
  if (!filas.length) return empty('No se han podido leer los precios de las aplicaciones.');
  return h('div', { class: 'tabla-x', tabindex: '0', role: 'region', 'aria-label': 'Precios con la campaña' },
    h('table', { class: 'cmp-t' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Plan'), h('th', { scope: 'col' }, 'Hoy'), h('th', { scope: 'col' }, 'Descuento'), h('th', { scope: 'col' }, 'Primer pago'), h('th', { scope: 'col' }, 'Por qué'))), h('tbody', {}, ...filas)));
}

function formulario(box: HTMLElement, d: Datos, fuera: () => void, editar?: Campana) {
  const base = PLANTILLAS.find((p) => p.id === (editar?.plantilla ?? 'black-friday')) ?? PLANTILLAS[0]!;
  const input = (props: Record<string, string>) => h('input', props) as HTMLInputElement;
  const sel = h('select', { id: 'c-plantilla' }, ...PLANTILLAS.map((p) => h('option', { value: p.id, ...(p.id === base.id ? { selected: '' } : {}) }, p.nombre))) as HTMLSelectElement;
  const nombre = input({ id: 'c-nombre', maxlength: '40', required: '' }), titular = input({ id: 'c-titular', maxlength: '120', required: '' });
  const ini = input({ id: 'c-ini', type: 'date', required: '' }), fin = input({ id: 'c-fin', type: 'date', required: '' });
  const pD = input({ id: 'c-d', type: 'number', min: '0', max: '60', step: '1', inputmode: 'numeric' }), pG = input({ id: 'c-g', type: 'number', min: '0', max: '50', step: '1', inputmode: 'numeric' });
  const por = h('p', { class: 'cmp-por' }), tabla = h('div', {}), msg = h('p', { class: 'cmp-msg', role: 'status', 'aria-live': 'polite' });
  const rellena = (p: Plantilla, todo: boolean) => {
    por.textContent = p.por;
    if (!todo) return;
    const [a, b] = fechas(p, hoy());
    nombre.value = p.nombre; ini.value = a; fin.value = b; pD.value = String(p.sugerido.directos); pG.value = String(p.sugerido.growth);
    titular.value = p.titular(Math.max(p.sugerido.directos, p.sugerido.growth));
  };
  if (editar) {
    nombre.value = editar.nombre; titular.value = editar.titular; ini.value = isoMadrid(editar.empieza); fin.value = isoMadrid(editar.termina - 1);
    pD.value = String(editar.apps.directos ?? 0); pG.value = String(editar.apps.growth ?? 0); rellena(base, false);
  } else rellena(base, true);
  const repinta = () => tabla.replaceChildren(precios(d.limites, +pD.value || 0, +pG.value || 0));
  sel.addEventListener('change', () => { rellena(PLANTILLAS.find((p) => p.id === sel.value)!, true); repinta(); });
  for (const i of [pD, pG]) i.addEventListener('input', repinta);
  repinta();
  const campo = (id: string, t: string, el: HTMLElement, ayuda?: string) => h('div', { class: 'cmp-c' }, h('label', { for: id }, t), el, ayuda ? h('small', {}, ayuda) : null);
  const form = h('form', { class: 'cmp-f pz pz--12' },
    h('h2', {}, editar ? `Cambiar «${editar.nombre}»` : 'Preparar una campaña'),
    h('p', { class: 'notas' }, 'Se guarda apagada: ningún precio cambia hasta que pulses «Encender». El descuento es solo para el primer pago de los clientes nuevos y la campaña se termina sola el último día.'),
    h('div', { class: 'cmp-g' },
      campo('c-plantilla', 'Temporada', sel), campo('c-nombre', 'Nombre (lo ven los clientes)', nombre),
      campo('c-ini', 'Primer día', ini), campo('c-fin', 'Último día (incluido)', fin),
      campo('c-d', 'DNI Directos: descuento %', pD, 'Se recorta solo para no bajar del precio mínimo'), campo('c-g', 'DNI Growth: descuento %', pG, 'Como mucho un 50 %'),
    ),
    campo('c-titular', 'Frase del aviso (arriba de los precios)', titular, 'Pon «hasta» si algún plan lleva menos descuento'),
    por, h('h3', {}, 'Lo que pagaría un cliente nuevo'), tabla,
    h('p', { class: 'notas' }, 'DNI Gym es gratis para todos, así que no lleva descuento. En cada web, al lado del precio rebajado, se enseña el precio más bajo de los 30 días anteriores, como pide la ley.'),
    h('div', { class: 'cmp-b' }, h('button', { type: 'submit', class: 'boton' }, 'Guardar apagada'), h('button', { type: 'button', class: 'boton boton--2', 'data-cancela': '' }, 'Cancelar')), msg);
  form.querySelector('[data-cancela]')!.addEventListener('click', () => void muestra(box, fuera));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    msg.textContent = 'Guardando…';
    void manda({ accion: 'guardar', ...(editar ? { id: editar.id } : {}), plantilla: sel.value, nombre: nombre.value, titular: titular.value, empieza: ini.value, termina: fin.value, apps: { directos: Math.min(60, Math.max(0, Math.trunc(+pD.value || 0))), growth: Math.min(50, Math.max(0, Math.trunc(+pG.value || 0))) } })
      .then((r) => (r.ok ? muestra(box, fuera, 'Guardada. Está apagada: enciéndela cuando quieras.') : void (msg.textContent = ERR[r.error ?? 'fallo'] ?? ERR.fallo!)));
  });
  box.replaceChildren(form);
  nombre.focus();
}

function estado(c: Campana, ahora: number): [string, string] {
  if (!c.encendida) return [c.termina <= ahora ? 'Terminada' : 'Apagada', 'apagada'];
  if (ahora < c.empieza) return ['Encendida · empieza sola', 'espera'];
  if (ahora < c.termina) return ['En marcha ahora', 'marcha'];
  return ['Terminada', 'apagada'];
}

function tarjeta(c: Campana, d: Datos, box: HTMLElement, fuera: () => void) {
  const [txt, cls] = estado(c, d.ahora), msg = h('p', { class: 'cmp-msg', role: 'status', 'aria-live': 'polite' });
  const enApp = (app: 'directos' | 'growth') => d.enApps?.[app]?.find((x) => x.id === c.id);
  const comprobado = c.encendida ? (['directos', 'growth'] as const).filter((a) => (c.apps[a] ?? 0) > 0).every((a) => enApp(a)?.enabled === 1) : true;
  const accion = (accion: string, pregunta: string) => () => {
    if (!confirm(pregunta)) return;
    msg.textContent = 'Un momento…';
    void manda({ accion, id: c.id }).then((r) => (r.ok ? muestra(box, fuera, accion === 'encender' ? 'Encendida. Te ha llegado un correo con el resumen.' : accion === 'apagar' ? 'Apagada.' : 'Borrada.')
      : void (msg.textContent = r.error === 'solapa' && r.con ? `Coincide en fechas con «${r.con}», que está encendida.` : ERR[r.error ?? 'fallo'] ?? ERR.fallo!)));
  };
  const apps = [c.apps.directos ? `DNI Directos hasta −${c.apps.directos} %` : null, c.apps.growth ? `DNI Growth hasta −${c.apps.growth} %` : null].filter(Boolean).join(' · ') || 'Sin descuento en ninguna app';
  const botones: Kid[] = [];
  const viva = c.termina > d.ahora;
  if (!c.encendida && viva) {
    const b1 = h('button', { type: 'button', class: 'boton' }, 'Encender'), b2 = h('button', { type: 'button', class: 'boton boton--2' }, 'Cambiar'), b3 = h('button', { type: 'button', class: 'boton boton--3' }, 'Borrar');
    b1.addEventListener('click', accion('encender', `¿Encender «${c.nombre}»?\n\n${apps}, solo en el primer pago de clientes nuevos.\nDel ${fechaLarga(c.empieza)} al ${fechaLarga(c.termina - 1)}. Se termina sola.\n\nLos precios de las webs cambian de verdad en esas fechas.`));
    b2.addEventListener('click', () => formulario(box, d, fuera, c));
    b3.addEventListener('click', accion('borrar', `¿Borrar «${c.nombre}»? No ha cambiado ningún precio.`));
    botones.push(b1, b2, b3);
  } else if (c.encendida && viva) {
    const b = h('button', { type: 'button', class: 'boton boton--3' }, 'Apagar ya');
    b.addEventListener('click', accion('apagar', d.ahora >= c.empieza ? `¿Apagar «${c.nombre}» ahora? Desde este momento todos pagan el precio de siempre.` : `¿Apagar «${c.nombre}»? Aún no ha empezado: no cambiará ningún precio.`));
    botones.push(b);
  }
  return h('article', { class: `cmp pz pz--6 cmp--${cls}` },
    h('p', { class: `cmp-e cmp-e--${cls}` }, txt), h('h3', {}, c.nombre), h('p', { class: 'cmp-ti' }, `«${c.titular}»`),
    h('p', {}, `Del ${fechaLarga(c.empieza)} al ${fechaLarga(c.termina - 1)}`), h('p', {}, apps),
    c.encendida && !comprobado ? h('p', { class: 'cmp-msg mal' }, 'Ojo: alguna aplicación no confirma tenerla encendida. Apágala y vuelve a encenderla.') : null,
    botones.length ? h('div', { class: 'cmp-b' }, ...botones) : null, msg);
}

function pinta(box: HTMLElement, d: Datos, fuera: () => void, aviso?: string) {
  const nueva = h('button', { type: 'button', class: 'boton' }, 'Preparar una campaña');
  nueva.addEventListener('click', () => formulario(box, d, fuera));
  const lista = d.campanas.length ? d.campanas.map((c) => tarjeta(c, d, box, fuera)) : [h('div', { class: 'pz pz--12' }, empty('Todavía no hay ninguna campaña. Prepara una con las fechas recomendadas de cada temporada: se guarda apagada.'))];
  const calendario = h('div', { class: 'pz pz--12' }, h('h2', {}, 'Temporadas recomendadas'),
    h('ul', { class: 'cmp-cal' }, ...PLANTILLAS.map((p) => { const [a, b] = fechas(p, hoy()); return h('li', {}, h('strong', {}, p.nombre), ` · ${new Date(`${a}T12:00:00Z`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })} – ${new Date(`${b}T12:00:00Z`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })} · `, h('small', {}, p.por)); })));
  const reg = d.registro.length ? h('div', { class: 'pz pz--12' }, h('h2', {}, 'Lo último que ha pasado'), h('ul', { class: 'cmp-reg' }, ...d.registro.slice(0, 8).map((r) => h('li', {}, h('time', { datetime: r.cuando }, new Date(r.cuando).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'medium', timeStyle: 'short' })), ` · ${r.que}`)))) : null;
  box.replaceChildren(
    h('header', { class: 'cima cima--camp' }, h('h1', {}, 'Campañas'), h('p', {}, 'Descuentos de temporada en DNI Directos y DNI Growth. Cambian el aviso y el precio de las dos webs a la vez, empiezan y terminan solos, y nunca bajan del precio mínimo que te deja margen.'), nueva),
    ...(aviso ? [h('p', { class: 'cmp-msg bien', role: 'status' }, aviso)] : []),
    h('div', { class: 'rejilla' }, ...lista, calendario, reg),
  );
}

export async function muestra(box: HTMLElement, fuera: () => void, aviso?: string) {
  const yo = ++pide;
  if (!box.childElementCount) box.replaceChildren(empty('Leyendo tus campañas…'));
  try {
    const r = await fetch('/panel/campanas', { credentials: 'same-origin' });
    if (r.status === 401) return fuera();
    if (!r.ok) throw new Error(String(r.status));
    const d = await r.json() as Datos;
    if (yo === pide) pinta(box, d, fuera, aviso);
  } catch {
    if (yo === pide) box.replaceChildren(empty('No se han podido leer tus campañas. Prueba otra vez en un momento.'));
  }
}
