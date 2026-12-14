import { $$, clamp, fine, lerp, onTick, reduced } from './motion';

const SNAP = '.btn,.link,.nav__links a,.brand,.hero__data a,.jump a,.srv__nav button,.foot a,.fab,.data a,.data button,.play,.chip';
const PULL = '.btn,.link,.nav__links a,.hero__data a,.jump a,.srv__nav button,.foot__top a,.fab,[data-copy]';

/**
 * Cursor al estilo del iPad: un disco que acompaña al puntero y toma la forma del botón que toca.
 * El puntero del sistema se mantiene, así nunca se pierde precisión ni accesibilidad.
 */
export function cursor() {
  if (!fine || reduced) return;
  const el = document.createElement('div'), label = document.createElement('span');
  el.className = 'cur';
  el.setAttribute('aria-hidden', 'true');
  el.append(label);
  document.body.append(el);

  const pull = new Set($$(PULL));
  let mx = 0, my = 0, snap: HTMLElement | null = null, big: HTMLElement | null = null, stop: (() => void) | null = null;
  const s = { x: 0, y: 0, w: 24, h: 24, r: 12 };

  const shift = (e: HTMLElement, x: number, y: number) => { e.style.setProperty('--mx', `${x.toFixed(1)}px`); e.style.setProperty('--my', `${y.toFixed(1)}px`); };
  const release = () => { if (snap && pull.has(snap)) shift(snap, 0, 0); snap = null; };
  const tick = (_: number, dt: number) => {
    let t = { x: mx - 12, y: my - 12, w: 24, h: 24, r: 12 };
    if (snap) {
      const b = snap.getBoundingClientRect(), dx = (mx - b.left - b.width / 2) / b.width, dy = (my - b.top - b.height / 2) / b.height;
      if (pull.has(snap)) shift(snap, dx * Math.min(10, b.width * 0.12), dy * 8);
      const pad = snap.matches('.btn,.fab,.chip,button') ? 5 : 2;
      const round = parseFloat(getComputedStyle(snap).borderTopLeftRadius) || 12;
      t = { x: b.left - pad + dx * 3, y: b.top - pad + dy * 3, w: b.width + pad * 2, h: b.height + pad * 2, r: Math.min(round + pad, b.height / 2 + pad) };
    } else if (big) t = { x: mx - 46, y: my - 46, w: 92, h: 92, r: 46 };
    const a = 1 - Math.exp(-dt * (snap || big ? 16 : 30));
    let rest = 0;
    for (const k of ['x', 'y', 'w', 'h', 'r'] as const) { s[k] = lerp(s[k], t[k], a); rest = Math.max(rest, Math.abs(s[k] - t[k])); }
    el.style.transform = `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0)`;
    el.style.width = `${s.w.toFixed(1)}px`;
    el.style.height = `${s.h.toFixed(1)}px`;
    el.style.borderRadius = `${s.r.toFixed(1)}px`;
    if (rest < 0.1) { stop?.(); stop = null; }
  };
  const wake = () => { stop ??= onTick(tick); };

  const look = (t: Element | null) => {
    const next = t?.closest<HTMLElement>(SNAP) ?? null, lab = next ? null : t?.closest<HTMLElement>('[data-cur]') ?? null;
    if (next !== snap) { release(); snap = next; }
    big = lab;
    if (lab) label.textContent = lab.dataset.cur ?? '';
    el.classList.toggle('snap', !!snap);
    el.classList.toggle('say', !!big);
    el.classList.toggle('dark', !!t?.closest('.srv,.how'));
  };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (!el.classList.contains('on')) { s.x = e.clientX - 12; s.y = e.clientY - 12; el.classList.add('on'); }
    mx = e.clientX; my = e.clientY;
    look(e.target as Element);
    wake();
  }, { passive: true });
  // Al desplazar la página cambia lo que hay debajo aunque el ratón no se mueva
  let last = 0;
  addEventListener('scroll', () => {
    const now = performance.now();
    if (!el.classList.contains('on') || now - last < 90) return;
    last = now;
    look(document.elementFromPoint(clamp(mx, 0, innerWidth - 1), clamp(my, 0, innerHeight - 1)));
    wake();
  }, { passive: true });
  addEventListener('pointerdown', () => el.classList.add('down'));
  addEventListener('pointerup', () => el.classList.remove('down'));
  document.documentElement.addEventListener('pointerleave', () => { el.classList.remove('on'); release(); });
}
