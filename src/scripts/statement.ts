import { $, fine, near, pointer, reduced, scene, splitWords, whileVisible } from './motion';
import { Sequence } from './sequence';

/** La frase que se enciende palabra a palabra mientras gira el monograma 3D. */
export function statement() {
  const root = $('[data-say]')!, canvas = $<HTMLCanvasElement>('canvas', root)!, words = splitWords($('[data-words]', root)!);
  const seq = new Sequence(canvas, '/media/3d/monogram', 40);
  near(root, () => void seq.load());
  if (reduced) { seq.set(0.5); words.forEach((w) => w.classList.add('on')); return; }
  let k = 0, shown = 0.1;
  scene(root, (v) => {
    k = v;
    const on = Math.round(Math.min(1, 0.06 + v * 1.12) * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < on));
  });
  whileVisible(root, (_, dt) => {
    const want = 0.04 + k * 0.8 + (fine ? pointer.sx * 0.14 : 0);
    shown += (want - shown) * (1 - Math.exp(-dt * 8));
    seq.set(shown);
  });
}
