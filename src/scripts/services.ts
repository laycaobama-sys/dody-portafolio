import { $, $$, clamp, fine, lerp, near, pointer, reduced, scene, whileVisible } from './motion';
import { Sequence } from './sequence';

/** Anillo 3D de servicios. La posición del desplazamiento manda: arrastrar o pulsar solo mueve la página. */
export function services() {
  if (reduced) return;
  const root = $('[data-srvs]')!, ring = $('.ring', root)!, wheel = $('.ring__in', root)!, items = $$('[data-srv]', root);
  const count = $('[data-count]', root)!, btns = $$<HTMLButtonElement>('[data-dir]', root), n = items.length, step = 360 / n;
  document.documentElement.classList.add('ring-on');
  const objs = $$<HTMLCanvasElement>('canvas', root).map((c) => new Sequence(c, `/media/3d/${c.dataset.obj}`, 24));
  near(root, () => objs.forEach((o) => void o.load()), '150%');

  let target = 0, f = 0, active = 0;
  const room = () => root.offsetHeight - innerHeight;
  const ends = () => { btns[0]!.disabled = active === 0; btns[1]!.disabled = active === n - 1; };
  ends();
  scene(root, (k) => {
    // Cada servicio se queda quieto un momento antes de dejar paso al siguiente
    const raw = k * (n - 1), i = Math.floor(raw), r = clamp((raw - i - 0.2) / 0.6);
    target = i + r * r * (3 - 2 * r);
    const now = clamp(Math.round(raw), 0, n - 1);
    if (now === active) return;
    active = now;
    items.forEach((el, j) => el.classList.toggle('on', j === active));
    count.textContent = `${active + 1} de ${n}`;
    ends();
  });

  whileVisible(root, (_, dt) => {
    f = lerp(f, target, 1 - Math.exp(-dt * 9));
    const sx = fine ? pointer.sx : 0, sy = fine ? pointer.sy : 0;
    wheel.style.transform = `translateZ(calc(var(--z)*-1)) rotateX(${(-4 - sy * 3).toFixed(2)}deg) rotateY(${(-f * step + sx * 5).toFixed(2)}deg)`;
    objs.forEach((o, i) => {
      let rel = (i - f) % n;
      if (rel > n / 2) rel -= n;
      if (rel < -n / 2) rel += n;
      if (Math.abs(rel) < 1.9) o.set(0.5 + rel * 0.42 + (Math.abs(rel) < 0.5 ? sx * 0.3 : 0));
    });
  });

  const go = (i: number) => scrollTo({ top: root.offsetTop + room() * clamp(i, 0, n - 1) / (n - 1), behavior: 'smooth' });
  btns.forEach((b) => b.addEventListener('click', () => go(active + Number(b.dataset.dir))));

  let x0 = 0, y0 = 0, moved = false, id = -1;
  ring.addEventListener('pointerdown', (e) => { if (e.button) return; x0 = e.clientX; y0 = scrollY; moved = false; id = e.pointerId; });
  ring.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) < 6) return;
    if (!moved) { moved = true; ring.setPointerCapture(id); }
    const top = root.offsetTop;
    scrollTo({ top: clamp(y0 - dx * (room() / (n - 1)) / (ring.clientWidth * 0.42), top, top + room()), behavior: 'instant' });
  });
  const drop = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; if (moved) go(active); };
  ring.addEventListener('pointerup', drop);
  ring.addEventListener('pointercancel', drop);
  $$('[data-go]', root).forEach((b) => b.addEventListener('click', () => { if (!moved) go(Number(b.dataset.go)); }));
}
