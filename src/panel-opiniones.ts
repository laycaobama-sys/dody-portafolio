/** Opiniones por comprobar y resultado de la revisión diaria. El texto de un cliente no se puede editar desde aquí. */
import { $, day, empty, h } from './panel-piezas';

interface Item { id: string; creada: string; estado: 'pendiente' | 'publicada' | 'rechazada'; idioma: string; nota: number; nombre: string; negocio: string; correo: string; texto: string; prueba: string | null; motivo: string | null; respuesta: string | null }
export interface Daily { dia: string; hora: string; ok: boolean; detalle: { que: string; ok: boolean; nota: string }[] }

const PROOF: [string, string][] = [['factura', 'Tiene factura mía'], ['proyecto', 'Estamos trabajando en su proyecto'], ['conversacion', 'Lo he visto en nuestra conversación'], ['llamada', 'He hablado con esta persona']];
const WHY: [string, string][] = [['no-cliente', 'No ha sido cliente'], ['insultos', 'Tiene insultos o amenazas'], ['datos', 'Da datos personales de otra persona'], ['publicidad', 'Es publicidad'], ['pedido', 'Me ha pedido que la quite (borra sus datos)']];
const name = (list: [string, string][], k: string | null) => list.find(([x]) => x === k)?.[1] ?? '';

const choose = (label: string, first: string, list: [string, string][]) => {
  const s = h('select', { 'aria-label': label }, h('option', { value: '' }, first), ...list.map(([v, t]) => h('option', { value: v }, t))) as HTMLSelectElement;
  return s;
};

function card(o: Item, act: (body: Record<string, string>) => Promise<void>): HTMLElement {
  const say = h('p', { class: 'op__e', role: 'status' });
  const button = (text: string, cls: string, go: () => void) => { const b = h('button', { type: 'button', class: cls }, text); b.addEventListener('click', go); return b; };
  const send = async (body: Record<string, string>) => { say.textContent = 'Guardando…'; try { await act({ id: o.id, ...body }); } catch { say.textContent = 'No se ha podido guardar. Prueba otra vez.'; } };
  const proof = choose('Cómo sabes que es cliente', '¿Cómo sabes que es cliente?', PROOF), why = choose('Por qué no se publica', '¿Por qué no se publica?', WHY);
  const need = (s: HTMLSelectElement, t: string, body: (v: string) => Record<string, string>) => () => { if (s.value) void send(body(s.value)); else { say.textContent = t; s.focus(); } };
  const reply = h('textarea', { rows: '3', maxlength: '1000', 'aria-label': `Respuesta a ${o.nombre}`, placeholder: 'Tu respuesta se verá debajo de la opinión' }) as HTMLTextAreaElement;
  reply.value = o.respuesta ?? '';
  const subject = encodeURIComponent('Tu opinión en ibraguimovstudio.com');
  const publish = h('div', { class: 'op__f' }, proof, button('Publicar', 'op__si', need(proof, 'Elige primero cómo sabes que es cliente.', (prueba) => ({ accion: 'publicar', prueba }))));
  const reject = h('div', { class: 'op__f' }, why, button(o.estado === 'publicada' ? 'Quitar de la web' : 'No publicar', 'op__no', need(why, 'Elige primero el motivo.', (motivo) => ({ accion: 'rechazar', motivo }))));
  return h('li', { class: `op op--${o.estado}` },
    h('p', { class: 'op__c' }, h('b', {}, o.nombre), o.negocio ? h('span', {}, o.negocio) : null, h('span', { class: 'op__n', role: 'img', 'aria-label': `${o.nota} de 5` }, '★'.repeat(o.nota), h('i', {}, '★'.repeat(5 - o.nota)))),
    h('blockquote', { lang: o.idioma }, o.texto),
    h('p', { class: 'op__d' }, day(o.creada.slice(0, 10), true), ' · ', h('a', { href: `mailto:${encodeURIComponent(o.correo).replace('%40', '@')}?subject=${subject}` }, o.correo), o.prueba ? ` · ${name(PROOF, o.prueba)}` : '', o.motivo ? ` · ${name(WHY, o.motivo)}` : ''),
    o.estado === 'publicada' ? h('details', {}, h('summary', {}, o.respuesta ? 'Cambiar tu respuesta' : 'Responder'), reply, h('div', { class: 'op__f' }, button('Guardar respuesta', 'op__si', () => void send({ accion: 'responder', respuesta: reply.value })))) : publish,
    o.estado === 'rechazada' ? null : o.estado === 'publicada' ? h('details', {}, h('summary', {}, 'Quitar'), reject) : reject,
    say);
}

export async function reviews() {
  const box = $('[data-reviews]');
  const r = await fetch('/panel/opiniones', { credentials: 'same-origin' }).catch(() => null);
  if (!r?.ok) { box.replaceChildren(empty('No se han podido leer las opiniones. Recarga la página en un momento.')); return; }
  const all = (await r.json() as { opiniones: Item[] }).opiniones, of = (e: Item['estado']) => all.filter((o) => o.estado === e);
  const act = async (body: Record<string, string>) => {
    const s = await fetch('/panel/opiniones', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!s.ok) throw new Error(String(s.status));
    await reviews();
  };
  const list = (items: Item[]) => h('ul', { class: 'ops' }, ...items.map((o) => card(o, act)));
  const wait = of('pendiente'), out = of('publicada'), no = of('rechazada');
  const fold = (t: string, items: Item[]) => (items.length ? h('details', { class: 'ops__g' }, h('summary', {}, `${t} (${items.length})`), list(items)) : null);
  box.replaceChildren(...[
    wait.length ? h('p', { class: 'ops__a' }, wait.length === 1 ? 'Hay 1 opinión esperando. No se ve en la web hasta que la publiques.' : `Hay ${wait.length} opiniones esperando. No se ven en la web hasta que las publiques.`) : empty(all.length ? 'No hay ninguna opinión esperando.' : 'Todavía no ha llegado ninguna. Envía este enlace a tus clientes y te aviso por correo cuando escriban:'),
    all.length ? null : h('p', { class: 'ops__l' }, h('a', { href: '/opiniones', target: '_blank', rel: 'noopener' }, 'ibraguimovstudio.com/opiniones')),
    wait.length ? list(wait) : null, fold('Publicadas', out), fold('No publicadas', no),
  ].filter((x): x is HTMLElement => !!x));
  if (location.hash === '#opiniones') { $('#opiniones').scrollIntoView(); history.replaceState(null, '', '/panel'); }
}

export function checks(days: Daily[]) {
  const box = $('[data-checks]'), last = days[0];
  const again = h('button', { type: 'button', class: 'op__no' }, 'Revisar ahora') as HTMLButtonElement;
  again.addEventListener('click', async () => {
    again.disabled = true;
    again.textContent = 'Revisando las cinco webs…';
    const r = await fetch('/panel/revisar', { method: 'POST', credentials: 'same-origin' }).catch(() => null), now = new Date().toISOString();
    if (!r?.ok) { again.disabled = false; again.textContent = 'No se ha podido. Espera un minuto'; return; }
    const detalle = (await r.json() as { revision: Daily['detalle'] }).revision;
    checks([{ dia: now.slice(0, 10), hora: now, ok: detalle.every((c) => c.ok || c.que === 'Aviso a Bing'), detalle }, ...days.slice(last?.dia === now.slice(0, 10) ? 1 : 0)]);
  });
  if (!last) { box.replaceChildren(empty('La primera revisión se hace esta madrugada.'), again); return; }
  const when = new Date(last.hora).toLocaleString('es-ES', { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }), bad = days.filter((d) => !d.ok).length;
  // Si la propia revisión se parase, el panel tiene que decirlo
  const late = Date.now() - Date.parse(last.hora) > 2 * 864e5, well = last.ok && !late;
  box.replaceChildren(
    h('p', { class: `rev ${well ? 'si' : 'no'}` }, late ? 'Hace días que no se revisa' : well ? 'Todo funciona' : 'Hay algo que mirar'),
    h('ul', { class: 'rev__l' }, ...last.detalle.map((c) => h('li', { class: c.ok ? 'si' : 'no' }, h('b', {}, c.que), h('span', {}, c.nota)))),
    h('p', { class: 'pie' }, `Última revisión: ${when}. Se repite cada madrugada${days.length > 1 ? `. En los últimos ${days.length} días hubo avisos en ${bad}` : ''}. Si algo falla, te llega un correo.`), again);
}
