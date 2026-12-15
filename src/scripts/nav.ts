import { $, $$ } from './motion';
import { t } from './textos';

/** Antes de saltar a un apartado se calcula la página entera: si no, las alturas estimadas desvían el salto. */
function jumps() {
  const all = () => document.documentElement.classList.add('todo');
  const near = (e: Event) => { if ((e.target as Element).closest?.('a[href^="#"]')) all(); };
  for (const type of ['pointerover', 'pointerdown', 'focusin', 'click']) addEventListener(type, near, { capture: true, passive: true });
  const go = () => { all(); document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' }); };
  if (location.hash.length > 1) go();
}

export function nav() {
  jumps();
  const bar = $('[data-nav]')!, btn = $('.nav__btn')!, menu = $('#menu')!, fab = $('[data-fab]')!;
  let y = scrollY;
  const onScroll = () => {
    const d = scrollY - y;
    if (Math.abs(d) < 6 && scrollY > 80) return;
    bar.classList.toggle('solid', scrollY > 40);
    bar.classList.toggle('up', d > 0 && scrollY > 320 && !bar.classList.contains('open'));
    y = scrollY;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = (open: boolean) => {
    bar.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? t('Cerrar menú') : t('Abrir menú'));
    document.body.style.overflow = open ? 'hidden' : '';
    $('main')!.inert = open;
  };
  btn.addEventListener('click', () => toggle(!bar.classList.contains('open')));
  menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) toggle(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) { toggle(false); btn.focus(); } });
  matchMedia('(min-width:901px)').addEventListener('change', (e) => { if (e.matches) toggle(false); });

  // Enlace activo del menú
  const links = new Map($$<HTMLAnchorElement>('a[href^="#"]', menu).map((a) => [a.hash.slice(1), a]));
  const mark = (now: string) => links.forEach((a, id) => {
    a.classList.toggle('on', id === now);
    if (id === now) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) mark(e.target.id); }, { rootMargin: '-45% 0px -54% 0px' });
  ['inicio', ...links.keys()].forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });

  // El botón flotante aparece al dejar la portada y se retira en el formulario, donde estorbaría
  const seen: Record<string, boolean> = { inicio: true, contacto: false };
  const fio = new IntersectionObserver((es) => {
    for (const e of es) seen[e.target.id] = e.isIntersecting;
    fab.classList.toggle('on', !seen.inicio && !seen.contacto);
  }, { threshold: 0.02 });
  for (const s of ['#inicio', '#contacto']) { const e = $(s); if (e) fio.observe(e); }
}
