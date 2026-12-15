import { $, fine, pointer, reduced, scrub, whileVisible } from './motion';

/** Trazo del proceso y retrato en 3D. */
export function details() {
  if (reduced) return;
  const line = $('.how__line')!;
  scrub(line, 0.85, 0.2, (k) => line.style.setProperty('--k', k.toFixed(4)));
  const pic = $('[data-tilt]')!, card = $('.me__card', pic)!;
  whileVisible(pic, () => {
    const r = pic.getBoundingClientRect(), v = (r.top + r.height / 2) / innerHeight - 0.5;
    const ry = fine ? pointer.sx * 13 - 9 : -12 + v * 16 + pointer.sx * 8, rx = -pointer.sy * 6 + v * 9;
    card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  });
}
