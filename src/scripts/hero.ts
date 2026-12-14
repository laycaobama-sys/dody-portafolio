import { $, $$, clamp, fine, pointer, reduced, whileVisible } from './motion';
import type { Wings } from '../three/wings';

export function hero() {
  const root = $('[data-hero]')!, box = $('.hero__wings', root)!, canvas = $<HTMLCanvasElement>('canvas', box)!;
  const dody = $('.hero__dody', root)!, name = $('.hero__name', root)!, chars = $$('.ch', root);
  if (reduced) return;
  // La portada se pinta con una imagen de las alas. El 3D en directo empieza cuando alguien mueve el ratón:
  // así la página aparece al instante y los móviles no gastan batería.
  let wings: Wings | null = null, t0 = 0, quality = 1, slow = 0, frames = 0, skip = false;
  const size = () => { if (wings) wings.size(box.clientWidth, box.clientHeight, clamp(devicePixelRatio * 1.5, 1.5, 2) * quality); };
  const start = async () => {
    const { createWings } = await import('../three/wings');
    wings = createWings(canvas);
    size();
    new ResizeObserver(size).observe(box);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); wings = null; box.classList.remove('live'); });
  };
  if (fine) addEventListener('pointermove', () => setTimeout(() => start().catch(() => { wings = null; }), document.readyState === 'complete' ? 0 : 900), { once: true, passive: true });

  // Letras que se inclinan en 3D hacia el cursor
  const pos = chars.map(() => ({ x: 0, y: 0, k: 0, a: 0 }));
  const measure = () => {
    const top = root.getBoundingClientRect().top;
    chars.forEach((c, i) => { const r = c.getBoundingClientRect(); Object.assign(pos[i]!, { x: r.left + r.width / 2, y: r.top - top + r.height / 2 }); });
  };
  if (fine) setTimeout(measure, 2200);
  addEventListener('resize', measure);

  let was = '';
  whileVisible(root, (now, dt) => {
    const top = root.getBoundingClientRect().top, h = root.clientHeight, k = clamp(-top / h);
    const sx = fine ? pointer.sx : 0, sy = fine ? pointer.sy : 0, state = `${k.toFixed(3)} ${sx.toFixed(3)} ${sy.toFixed(3)}`;
    if (state !== was) {
      was = state;
      dody.style.transform = `translate3d(${-sx * 16}px,${k * h * 0.16}px,0) rotateY(${sx * 3.2}deg) scale(${1 + k * 0.05})`;
      name.style.transform = `translate3d(${sx * 18}px,${-k * h * 0.14 + sy * 5}px,0)`;
    }
    if (fine && now > 2.2) {
      const R = Math.max(150, innerWidth * 0.14), s = 1 - Math.exp(-dt * 9);
      chars.forEach((c, i) => {
        const p = pos[i]!, dx = pointer.x - p.x, dy = pointer.y - top - p.y;
        const g = pointer.seen ? Math.exp(-(dx * dx + dy * dy) / (R * R)) : 0;
        p.k += (g - p.k) * s;
        p.a += (clamp(dx / R, -1, 1) * g - p.a) * s;
        c.style.transform = p.k < 0.004 ? '' : `translate3d(0,${-p.k * 9}px,${p.k * 60}px) rotateX(${p.k * 13}deg) rotateY(${p.a * 34}deg)`;
      });
    }
    if (!wings) return;
    t0 ||= now;
    // Si el ordenador va justo, se baja la definición de las alas y, al final, los fotogramas
    if (frames++ > 20 && frames < 400) {
      slow = Math.max(0, slow + (dt > 0.026 ? 1 : -0.6));
      if (slow > 24) { slow = 0; if (quality > 0.55) { quality -= 0.17; size(); } else skip = true; }
    }
    if (skip && frames % 2) return;
    const live = fine && pointer.seen;
    wings.open(1 - k * 0.75);
    wings.pointer(live ? pointer.x / innerWidth * 2 - 1 : Math.sin(now * 0.4) * 0.6, live ? 1 - (pointer.y - top) / box.clientHeight * 2 : 0.3 + Math.sin(now * 0.27) * 0.3);
    wings.tilt(sx * 0.14, sy * 0.07);
    wings.render(now);
    if (now - t0 > 0.1) box.classList.add('live');
  }, '0px');
}
