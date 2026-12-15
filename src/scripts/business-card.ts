import { $, clamp, fine, pointer, reduced, whileVisible } from './motion';

/** Tarjeta de visita que se gira con un toque o arrastrando. */
export function businessCard() {
  const root = $('[data-card]')!, card = $<HTMLButtonElement>('.bc__in', root)!;
  let turns = 0, drag: { x: number; from: number } | null = null, pull = 0, moved = false, ry = -150, rx = 10;
  if (reduced) {
    card.addEventListener('click', () => { turns = turns ? 0 : 1; card.style.transform = `rotateY(${turns * 180}deg)`; });
    return;
  }
  card.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, from: ry }; pull = 0; moved = false; });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    pull = (e.clientX - drag.x) * 0.55;
    if (Math.abs(pull) > 4) moved = true;
  }, { passive: true });
  const end = () => { if (drag && moved) turns = Math.round((drag.from + pull * 1.5) / 180); drag = null; };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
  card.addEventListener('click', (e) => { if (!moved || !e.detail) turns += 1; moved = false; });
  whileVisible(root, (_, dt) => {
    const r = root.getBoundingClientRect(), live = fine ? pointer.seen : true;
    const px = !live ? 0 : fine ? clamp((pointer.x - r.left - r.width / 2) / innerWidth * 2, -1, 1) : pointer.sx, py = !live ? 0 : fine ? (pointer.y - r.top - r.height / 2) / innerHeight : pointer.sy * 0.5;
    const want = drag && moved ? drag.from + pull : turns * 180 + px * 16, s = 1 - Math.exp(-dt * (drag ? 18 : 5.5));
    ry += (want - ry) * s;
    rx += (-py * 16 - rx) * s;
    card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  }, '-4%');
}
