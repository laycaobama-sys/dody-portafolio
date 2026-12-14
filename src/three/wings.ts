import {
  AdditiveBlending, BufferGeometry, Float32BufferAttribute, Group, LineSegments, PerspectiveCamera, Scene, ShaderMaterial, Vector2, WebGLRenderer,
} from 'three';

/**
 * Alas de plumas dibujadas con líneas, el motivo de la tarjeta de visita.
 * Todo el movimiento ocurre en la tarjeta gráfica: la CPU solo actualiza cinco números por fotograma.
 */
const VERT = /* glsl */ `
attribute vec2 aLocal;   // x: a lo largo de la pluma, y: hacia el borde
attribute vec4 aFeather; // ángulo, lado, orden (0-1), azar
attribute vec2 aUv;      // u en la pluma, t en la barba
attribute float aCopper;
uniform float uTime, uOpen, uAspect;
uniform vec2 uPointer;
varying float vA; varying float vGlow; varying float vCopper; varying float vT;
void main() {
  float side = aFeather.y, order = aFeather.z, rnd = aFeather.w, u = aUv.x;
  float open = clamp(uOpen * 1.5 - order * 0.5, 0.0, 1.0);
  open = 1.0 - pow(1.0 - open, 3.0);
  float breathe = sin(uTime * 0.55 + order * 2.2) * 0.035;
  float flutter = sin(uTime * 1.1 + u * 3.2 + rnd * 6.28) * 0.03 * u * u;
  float ang = mix(-1.15, aFeather.x, open) + breathe + flutter;
  float bend = (0.34 + rnd * 0.16) * u * u;         // curvatura de la pluma
  vec2 p = vec2(aLocal.x, aLocal.y * (0.55 + 0.45 * open) - bend * aLocal.x * 0.42);
  float c = cos(ang), s = sin(ang);
  vec3 q = vec3((p.x * c - p.y * s), p.x * s + p.y * c, 0.0);
  q.x = side * (q.x + 0.25);
  q.y -= 0.9;
  q.z = -order * 1.5 + sin(u * 2.4 + order * 3.0) * 0.55 - abs(aLocal.y) * 0.5;
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(q, 1.0);
  vec2 d = clip.xy / clip.w - uPointer;
  d.x *= uAspect;
  vGlow = exp(-dot(d, d) * 5.5);
  vT = aUv.y;
  vA = (1.0 - aUv.y * 0.72) * smoothstep(0.02, 0.2, u) * (0.4 + 0.6 * open);
  vCopper = aCopper;
  gl_Position = clip;
}`;
const FRAG = /* glsl */ `
precision mediump float;
varying float vA; varying float vGlow; varying float vCopper; varying float vT;
void main() {
  vec3 deep = vec3(0.10, 0.15, 0.52), pale = vec3(0.34, 0.44, 0.98), cop = vec3(0.92, 0.62, 0.40);
  vec3 col = mix(deep, pale, vT * 0.55);
  col = mix(col, cop, clamp(vCopper * 0.85 + vGlow * 0.9, 0.0, 1.0));
  gl_FragColor = vec4(col, vA * (0.8 + vGlow * 0.12 + vCopper * 0.2));
}`;

function geometry(feathers: number, barbs: number): BufferGeometry {
  const local: number[] = [], feather: number[] = [], uv: number[] = [], cop: number[] = [], pos: number[] = [];
  const rnd = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  for (const side of [-1, 1]) for (let f = 0; f < feathers; f++) {
    const order = f / (feathers - 1), r = rnd(f + 1);
    const ang = -0.42 + order * 1.98, len = 6.9 - order * 2.3 + r * 0.7, wide = 0.82 + (1 - order) * 0.25;
    const put = (x: number, y: number, u: number, t: number, c: number) => {
      pos.push(0, 0, 0); local.push(x, y); feather.push(ang, side, order, r); uv.push(u, t); cop.push(c);
    };
    const shaft = f % 3 === 1 ? 1 : 0.12;
    for (let i = 0; i < 36; i++) for (const k of [i, i + 1]) put((k / 36) * len, 0, k / 36, 0, shaft);
    for (let i = 4; i < barbs; i++) {
      const u = i / barbs, w = wide * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.8) + 0.04;
      for (const v of [-1, 1]) for (let k = 0; k < 4; k++) for (const j of [k, k + 1]) {
        const t = j / 4;
        put(u * len + w * (t * 1.05 + t * t * 0.45), v * w * (t - t * t * 0.28), Math.min(1, u + t * 0.08), t, 0);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('aLocal', new Float32BufferAttribute(local, 2));
  g.setAttribute('aFeather', new Float32BufferAttribute(feather, 4));
  g.setAttribute('aUv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('aCopper', new Float32BufferAttribute(cop, 1));
  return g;
}

export interface Wings { render(time: number): void; size(w: number, h: number, dpr: number): void; pointer(x: number, y: number): void; open(k: number): void; tilt(x: number, y: number): void; dispose(): void }

export function createWings(canvas: HTMLCanvasElement, dense = true): Wings {
  // Sin suavizado por hardware: en tarjetas integradas es lo que más cuesta. En su lugar se dibuja a más tamaño.
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  const scene = new Scene(), cam = new PerspectiveCamera(36, 1, 0.1, 50), group = new Group();
  cam.position.set(0, 0.35, 9);
  const mat = new ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uOpen: { value: 0 }, uAspect: { value: 1 }, uPointer: { value: new Vector2(9, 9) } },
  });
  const geo = geometry(dense ? 12 : 9, dense ? 150 : 84);
  const lines = new LineSegments(geo, mat);
  lines.frustumCulled = false;
  group.add(lines);
  scene.add(group);
  const u = mat.uniforms as { uTime: { value: number }; uOpen: { value: number }; uAspect: { value: number }; uPointer: { value: Vector2 } };
  return {
    render(time) { u.uTime.value = time; renderer.render(scene, cam); },
    size(w, h, dpr) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      u.uAspect.value = cam.aspect;
      group.scale.setScalar(Math.min(1.12, Math.max(0.62, cam.aspect / 1.75)));
      group.position.y = cam.aspect < 1 ? 0.7 : 0;
    },
    pointer(x, y) { u.uPointer.value.set(x, y); },
    open(k) { u.uOpen.value = k; },
    tilt(x, y) { group.rotation.set(y, x, 0); },
    dispose() { geo.dispose(); mat.dispose(); renderer.dispose(); },
  };
}
