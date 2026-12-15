/** Un único bucle de animación para toda la página y utilidades de desplazamiento y puntero. */
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (t: number) => 1 - Math.pow(1 - t, 3);
export const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
export const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

type Tick = (now: number, dt: number) => void;
const ticks = new Set<Tick>();
let raf = 0, last = 0;
const loop = (now: number) => {
  const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
  last = now;
  const s = 1 - Math.exp(-dt * 7);
  drift(now);
  pointer.sx += (pointer.nx - pointer.sx) * s;
  pointer.sy += (pointer.ny - pointer.sy) * s;
  for (const t of ticks) t(now / 1000, dt);
  raf = ticks.size ? requestAnimationFrame(loop) : 0;
};
export function onTick(fn: Tick): () => void {
  ticks.add(fn);
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  return () => ticks.delete(fn);
}

/** Puntero en píxeles y normalizado (-1…1), suavizado. */
export const pointer = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0, sx: 0, sy: 0, seen: false };
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  pointer.x = e.clientX; pointer.y = e.clientY;
  if (reduced) return;
  pointer.nx = (e.clientX / innerWidth) * 2 - 1;
  pointer.ny = (e.clientY / innerHeight) * 2 - 1;
  pointer.seen = true;
}, { passive: true });

// Sin ratón, la escena responde al dedo y a la inclinación del teléfono; si no pasa nada, deriva despacio.
let touching = 0;
const tilt = { x: 0, y: 0, bx: NaN, by: 0 };
if (!fine && !reduced) {
  const finger = (e: TouchEvent) => {
    const f = e.touches[0];
    if (!f) return;
    pointer.x = f.clientX; pointer.y = f.clientY; pointer.seen = true;
    pointer.nx = (f.clientX / innerWidth) * 2 - 1;
    pointer.ny = (f.clientY / innerHeight) * 2 - 1;
    touching = performance.now() + 700;
  };
  addEventListener('touchstart', finger, { passive: true });
  addEventListener('touchmove', finger, { passive: true });
  addEventListener('touchend', () => { pointer.seen = false; }, { passive: true });
  addEventListener('deviceorientation', (e) => {
    if (e.gamma === null || e.beta === null) return;
    if (Number.isNaN(tilt.bx)) { tilt.bx = e.gamma; tilt.by = e.beta; }
    // La postura de partida se adapta poco a poco a cómo se sujeta el teléfono
    tilt.bx += (e.gamma - tilt.bx) * 0.012; tilt.by += (e.beta - tilt.by) * 0.012;
    tilt.x = clamp((e.gamma - tilt.bx) / 22, -1, 1); tilt.y = clamp((e.beta - tilt.by) / 22, -1, 1);
  }, { passive: true });
}
function drift(now: number) {
  if (fine || reduced || now < touching) return;
  const t = now / 1000;
  pointer.nx = clamp(Math.sin(t * 0.55) * 0.6 + tilt.x, -1, 1);
  pointer.ny = clamp(Math.sin(t * 0.37 + 1) * 0.4 + tilt.y, -1, 1);
}

/** Ejecuta `on` solo mientras el elemento está cerca de la pantalla. */
export function whileVisible(el: Element, on: Tick, margin = '10%') {
  let off: (() => void) | null = null;
  new IntersectionObserver(([e]) => {
    if (e!.isIntersecting) off ??= onTick(on);
    else { off?.(); off = null; }
  }, { rootMargin: margin }).observe(el);
}

/** Progreso 0-1 del paso de un elemento por la pantalla. `from`/`to`: posición de su borde superior en alturas de pantalla. */
export function scrub(el: HTMLElement, from: number, to: number, fn: (k: number) => void) {
  let prev = -1;
  whileVisible(el, () => {
    const r = el.getBoundingClientRect(), vh = innerHeight;
    const k = clamp((from * vh - r.top) / ((from - to) * vh));
    if (Math.abs(k - prev) > 0.0005) { prev = k; fn(k); }
  }, '30%');
}

/** Progreso 0-1 de una escena fija (contenedor alto con hijo sticky). */
export function scene(el: HTMLElement, fn: (k: number) => void) {
  let prev = -1;
  whileVisible(el, () => {
    const r = el.getBoundingClientRect();
    const k = clamp(-r.top / Math.max(1, r.height - innerHeight));
    if (Math.abs(k - prev) > 0.0005) { prev = k; fn(k); }
  });
}

export function reveals() {
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.04, rootMargin: '0px 0px -8% 0px' });
  $$('[data-r]').forEach((e) => io.observe(e));
}

/** Envuelve cada palabra en un <span> conservando <em> y <br>. */
export function splitWords(el: HTMLElement): HTMLSpanElement[] {
  const out: HTMLSpanElement[] = [];
  const walk = (n: Node) => {
    for (const c of Array.from(n.childNodes)) {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        for (const w of (c.textContent ?? '').match(/\s*\S+\s*/g) ?? []) {
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = w.replace(/\s+/g, ' ');
          out.push(s);
          f.append(s);
        }
        c.replaceWith(f);
      } else walk(c);
    }
  };
  walk(el);
  return out;
}

/** Ejecuta `fn` una vez, cuando el elemento está a punto de verse. Sirve para cargar lo pesado solo si hace falta. */
export function near(el: Element, fn: () => void, margin = '120%') {
  const io = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin });
  // Nunca compite con la portada: lo pesado se descarga cuando la persona empieza a moverse por la página
  if (scrollY > 80) { io.observe(el); return; }
  const go = () => { for (const t of ['scroll', 'keydown', 'pointerdown']) removeEventListener(t, go); io.observe(el); };
  for (const t of ['scroll', 'keydown', 'pointerdown']) addEventListener(t, go, { passive: true });
}
