import { $$, clamp, fine, onTick, reduced } from './motion';

const ITEMS = 'a,button,summary,[role=tab],.acepto label,.opt label,[data-cur]';
const PULL = '.btn,.link,.nav__links>a,.hero__data a,.jump a,.srv__nav button,.foot__top a,.fab,[data-copy]';
const LIGHT = '.srv,.how,.cuerpo,.preg,.mas,.con__r,.tabla';

/** Muelle: persigue un valor con un pequeño rebote al llegar. */
class Spring {
  v = 0;
  constructor(public x: number, private k = 420, private c = 30) {}
  step(to: number, dt: number) { this.v += ((to - this.x) * this.k - this.v * this.c) * dt; this.x += this.v * dt; return Math.abs(to - this.x) + Math.abs(this.v) * 0.02; }
  jump(to: number) { this.x = to; this.v = 0; }
}

/**
 * Cuatro esquinas que acompañan al puntero y enmarcan lo que se puede pulsar.
 * El puntero en sí es una imagen del sistema (ver base.css): nunca va por detrás de la mano.
 */
export function cursor() {
  if (!fine) return;
  const root = document.createElement('div'), tag = document.createElement('span'), wave = document.createElement('b');
  root.className = 'mira';
  root.setAttribute('aria-hidden', 'true');
  const corners = [0, 1, 2, 3].map(() => document.createElement('i'));
  root.append(...corners, tag, wave);
  document.body.append(root);

  const pull = new Set($$(PULL));
  let mx = 0, my = 0, px = 0, py = 0, on: HTMLElement | null = null, down = false, idle = 0, seen = false, stop: (() => void) | null = null;
  const x = new Spring(0, 640, 42), y = new Spring(0, 640, 42), w = new Spring(13), h = new Spring(13), turn = new Spring(0, 190, 17), show = new Spring(0, 260, 32);
  let roll = 0;

  const shift = (e: HTMLElement, a: number, b: number) => { e.style.setProperty('--mx', `${a.toFixed(1)}px`); e.style.setProperty('--my', `${b.toFixed(1)}px`); };
  const release = () => { if (on && pull.has(on)) shift(on, 0, 0); on = null; };
  /** En un enlace partido en dos líneas se enmarca solo el trozo que hay bajo el puntero. */
  const box = (e: HTMLElement) => {
    const rs = e.getClientRects();
    if (rs.length > 1) for (const r of rs) if (mx >= r.left - 2 && mx <= r.right + 2 && my >= r.top - 2 && my <= r.bottom + 2) return r;
    return e.getBoundingClientRect();
  };
  const tick = (_: number, dt: number) => {
    let tx = mx + 7, ty = my + 9, tw = 15, th = 15, to = roll, vis = idle > 0.7 ? 0 : 0.8;
    if (on) {
      if (!on.isConnected) release();
      else {
        const b = box(on), dx = clamp((mx - b.left - b.width / 2) / b.width, -0.6, 0.6), dy = clamp((my - b.top - b.height / 2) / b.height, -0.6, 0.6);
        if (!reduced && pull.has(on)) shift(on, dx * Math.min(10, b.width * 0.12), dy * 8);
        const pad = b.height > 120 ? 9 : 5;
        tx = b.left + b.width / 2 + dx * 3; ty = b.top + b.height / 2 + dy * 3; tw = b.width / 2 + pad; th = b.height / 2 + pad;
        // Termina en la media vuelta más cercana: con un cuarto, el marco quedaría tumbado
        to = Math.round(roll / 180) * 180; vis = 1;
      }
    } else {
      idle += dt;
      // Rueda con el movimiento, como una brújula
      if (!reduced) roll += clamp(Math.hypot(mx - px, my - py), 0, 60) * 0.55 * Math.sign(mx - px || 1);
      to = roll;
      if (idle > 0.7) { tw = th = 4; }
    }
    px = mx; py = my;
    if (down) { tw *= on ? 0.94 : 0.6; th *= on ? 0.82 : 0.6; }
    let rest = 0;
    for (let i = 0; i < 2; i++) rest = Math.max(x.step(tx, dt / 2), y.step(ty, dt / 2), w.step(tw, dt / 2), h.step(th, dt / 2), turn.step(to, dt / 2) * 0.2, show.step(vis, dt / 2) * 20);
    const a = turn.x * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), ww = Math.max(2, w.x), hh = Math.max(2, h.x);
    corners.forEach((e, i) => {
      const cx = i % 3 ? ww : -ww, cy = i < 2 ? -hh : hh;
      e.style.transform = `translate3d(${(x.x + cx * c - cy * s).toFixed(1)}px,${(y.x + cx * s + cy * c).toFixed(1)}px,0) rotate(${(turn.x + i * 90).toFixed(1)}deg)`;
    });
    root.style.setProperty('--ver', clamp(show.x).toFixed(2));
    if (tag.textContent) tag.style.transform = `translate3d(${mx + 24}px,${my + 22}px,0)`;
    if (rest < 0.15 && (on || idle > 1.2)) { stop?.(); stop = null; if (on) roll = to; }
  };
  const wake = () => { stop ??= onTick(tick); };

  const look = (t: Element | null) => {
    let next = t?.closest<HTMLElement>(ITEMS) ?? null;
    if (next && (next.offsetWidth > innerWidth * 0.94 || next.matches(':disabled,.mira *'))) next = null;
    if (next !== on) { release(); on = next; idle = 0; }
    const text = next?.dataset.cur ?? '';
    if (text) tag.textContent = text;
    root.classList.toggle('diga', !!text);
    root.classList.toggle('claro', !!t?.closest(LIGHT) && !t.closest('.btn--dark,.lista3d,.obras__i'));
  };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (!seen) { seen = true; x.jump(e.clientX); y.jump(e.clientY); px = e.clientX; py = e.clientY; root.classList.add('on'); }
    mx = e.clientX; my = e.clientY; idle = 0;
    look(e.target as Element);
    wake();
  }, { passive: true });
  // Al desplazar la página cambia lo que hay debajo aunque el ratón no se mueva
  let last = 0;
  addEventListener('scroll', () => {
    const now = performance.now();
    if (!seen || now - last < 90) return;
    last = now;
    look(document.elementFromPoint(clamp(mx, 0, innerWidth - 1), clamp(my, 0, innerHeight - 1)));
    wake();
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    down = true; wake();
    if (!reduced) ring(wave, e.clientX, e.clientY);
  });
  addEventListener('pointerup', () => { down = false; if (seen) wake(); });
  document.documentElement.addEventListener('pointerleave', () => { seen = false; root.classList.remove('on'); release(); });
}

/** Onda de cobre que sale del punto donde se pulsa. */
function ring(el: HTMLElement, x: number, y: number) {
  const at = `translate(${x}px,${y}px)`;
  el.animate([{ opacity: 0.9, transform: `${at} scale(.2)` }, { opacity: 0, transform: `${at} scale(1)` }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
}

/** En el móvil no hay puntero: al tocar algo que se puede pulsar, responde con la misma onda. */
export function touches() {
  if (fine || reduced) return;
  const box = document.createElement('div'), wave = document.createElement('b');
  box.className = 'mira on';
  box.setAttribute('aria-hidden', 'true');
  box.append(wave);
  document.body.append(box);
  addEventListener('pointerdown', (e) => { if ((e.target as Element).closest?.('a,button,summary,label')) ring(wave, e.clientX, e.clientY); }, { passive: true });
}
