import { $, $$, fine, pointer, reduced, reveals, whileVisible } from './scripts/motion';
import { nav } from './scripts/nav';
import { cursor, touches } from './scripts/cursor';
import { hint } from './scripts/aviso-idioma';
import { metrics } from './scripts/metrics';

/** El objeto 3D o la captura de la cabecera siguen al cursor. */
function heading() {
  const pic = $('.cab [data-tilt]');
  if (reduced) return;
  const card = pic && $('.cab__p,.me__card', pic);
  if (card) whileVisible(pic, () => { card.style.setProperty('--ry', `${(pointer.sx * 9 - 10).toFixed(2)}deg`); card.style.setProperty('--rx', `${(4 - pointer.sy * 6).toFixed(2)}deg`); });
  const obj = $('[data-obj]');
  if (!obj) return;
  let asked = false;
  const wake = async () => {
    if (asked) return;
    asked = true;
    const { Sequence } = await import('./scripts/sequence');
    const c = Object.assign(document.createElement('canvas'), { width: 520, height: 520 });
    const seq = new Sequence(c, `/media/3d/${obj.dataset.obj}`, 24);
    c.setAttribute('aria-hidden', 'true');
    await seq.load();
    $('img', obj)!.replaceWith(c);
    whileVisible(obj, () => seq.set(0.5 + pointer.sx * 0.5));
  };
  for (const g of fine ? ['pointermove'] : ['touchstart', 'scroll']) addEventListener(g, () => void wake(), { once: true, passive: true });
}

/** Marca en el índice el apartado que se está leyendo. */
function index() {
  const links = new Map($$<HTMLAnchorElement>('.indice a').map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  if (!links.size) return;
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) links.forEach((a, id) => a.classList.toggle('on', id === e.target.id));
  }, { rootMargin: '-18% 0px -72% 0px' });
  links.forEach((_, id) => { const t = document.getElementById(id); if (t) io.observe(t); });
}

document.documentElement.classList.add('js');
for (const start of [nav, reveals, heading, index, cursor, touches, hint, metrics]) {
  try { start(); } catch (err) { console.error(`No se pudo iniciar ${start.name}`, err); }
}
// Lo que solo necesita una página se descarga solo en ella
if ($('[data-form]')) void import('./scripts/contact-form').then((m) => m.contactForm());
if ($('[data-card]')) void import('./scripts/business-card').then((m) => m.businessCard());
if ($('[data-enlace]')) void import('./scripts/enlace').then((m) => m.enlace());
// En su página, el formulario tiene que estar listo desde el principio
if ($('[data-opis]')) void import('./scripts/opinion').then((m) => m.opinion());
if ($('.hola [data-vcard]')) void import('./scripts/contact-form').then((m) => m.saveContact());
