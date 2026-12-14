import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { copper, engraving, night } from '../../src/three/copper';

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, r: [number, number, number] = [0, 0, 0]) => {
  const k = new THREE.Mesh(g, m);
  k.position.set(x, y, z);
  k.rotation.set(...r);
  return k;
};
const box = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 6, r);
const group = (...a: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...a); return g; };
const ring = (r: number, t: number, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 24, 120, arc);
const lined = () => copper({ bumpMap: engraving(14, 3), bumpScale: 1.6 });
const light = () => copper({ color: 0xf2c9a2, roughness: 0.16 });

/** Extrusión con bordes redondeados de un polígono. */
function plate(pts: [number, number][], radius: number, depth: number) {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = new THREE.Vector2(...pts[i]!), a = new THREE.Vector2(...pts[(i + n - 1) % n]!), b = new THREE.Vector2(...pts[(i + 1) % n]!);
    const u = a.sub(p).normalize().multiplyScalar(radius).add(p), v = b.sub(p).normalize().multiplyScalar(radius).add(p);
    if (i === 0) s.moveTo(u.x, u.y); else s.lineTo(u.x, u.y);
    s.quadraticCurveTo(p.x, p.y, v.x, v.y);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 6, curveSegments: 16 });
  g.translate(0, 0, -depth / 2);
  return g;
}

export const OBJECTS: Record<string, () => THREE.Group> = {
  // Ventana de navegador con cursor
  web: () => group(
    mesh(box(3.5, 2.5, 0.34, 0.16), night()),
    mesh(box(3.5, 0.52, 0.42, 0.14), copper(), 0, 0.99, 0.02),
    ...[-1.42, -1.14, -0.86].map((x) => mesh(new THREE.SphereGeometry(0.085, 24, 16), light(), x, 0.99, 0.24)),
    mesh(box(1.5, 0.2, 0.12, 0.06), copper(), -0.72, 0.32, 0.2),
    mesh(box(1.05, 0.12, 0.1, 0.05), copper({ color: 0x8f5a3c }), -0.94, -0.02, 0.2),
    mesh(box(0.86, 0.3, 0.14, 0.07), light(), -1.04, -0.52, 0.21),
    mesh(box(1.1, 1.22, 0.14, 0.08), lined(), 0.95, -0.14, 0.2),
    mesh(plate([[0, 0], [0.98, -0.46], [0.52, -0.6], [0.36, -1.08]], 0.05, 0.14), light(), 0.34, -0.5, 0.62),
  ),
  // Capas apiladas
  software: () => {
    const g = group(...[0, 1, 2].map((i) => mesh(box(2.7, 2.7, 0.26, 0.12), i === 1 ? night() : i === 0 ? copper({ color: 0xa9633c }) : lined(), 0, 0, (i - 1) * 0.86)));
    g.rotation.set(-1.02, 0, 0.78);
    const w = group(g);
    w.position.y = 0;
    return w;
  },
  // Núcleo con órbitas
  ia: () => group(
    mesh(new THREE.IcosahedronGeometry(0.92, 0), lined()),
    mesh(new THREE.IcosahedronGeometry(1.0, 0), new THREE.MeshPhysicalMaterial({ color: 0x3d53c4, metalness: 0.2, roughness: 0.1, transparent: true, opacity: 0.16, flatShading: true })),
    mesh(ring(1.62, 0.035), light(), 0, 0, 0, [1.25, 0.2, 0]),
    mesh(ring(1.62, 0.035), copper(), 0, 0, 0, [1.25, 1.2, 0.6]),
    mesh(ring(1.62, 0.035), night({ color: 0x2c44a8 }), 0, 0, 0, [0.35, -0.5, 0]),
    ...([[1.5, 0.62, 0.1], [-1.42, 0.5, 0.65], [0.35, -1.5, 0.45], [-0.6, 1.42, -0.5]] as const).map(([x, y, z], i) => mesh(new THREE.SphereGeometry(i % 2 ? 0.14 : 0.2, 32, 24), i % 2 ? night({ color: 0x2c44a8 }) : light(), x, y, z)),
  ),
  // Lupa sobre barras que suben
  seo: () => group(
    ...[0.7, 1.15, 1.7, 2.4].map((h, i) => mesh(box(0.46, h, 0.46, 0.08), i === 3 ? lined() : night(), -1.28 + i * 0.64, -1.32 + h / 2, -0.25)),
    mesh(ring(0.86, 0.13), copper(), 0.32, 0.36, 0.62),
    mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.05, 64), new THREE.MeshPhysicalMaterial({ color: 0x9db2ff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.2, envMapIntensity: 2 }), 0.32, 0.36, 0.62, [Math.PI / 2, 0, 0]),
    mesh(new THREE.CapsuleGeometry(0.13, 1.05, 12, 24), light(), 1.36, -0.68, 0.62, [0, 0, 0.785]),
  ),
  // Claqueta con botón de reproducción
  video: () => group(
    mesh(box(3.2, 2.1, 0.4, 0.14), night(), 0, -0.34),
    mesh(box(3.2, 0.42, 0.46, 0.08), lined(), 0, 0.72, 0.02),
    mesh(box(3.2, 0.42, 0.46, 0.08), copper(), 0.06, 1.28, 0.02, [0, 0, 0.2]),
    ...[-1.1, -0.35, 0.4, 1.15].map((x) => mesh(box(0.26, 0.5, 0.5, 0.04), night({ color: 0x0b1330 }), x + 0.02, 1.29 + x * 0.2, 0.02, [0, 0, -0.35])),
    mesh(plate([[-0.42, 0.56], [0.56, 0], [-0.42, -0.56]], 0.16, 0.2), light(), 0.02, -0.36, 0.36),
  ),
  // Antena con ondas
  streaming: () => group(
    mesh(new THREE.SphereGeometry(0.42, 48, 32), light()),
    ...[0.92, 1.36, 1.8].flatMap((r, i) => [0, Math.PI].map((a) => mesh(ring(r, 0.1 - i * 0.012, 1.5), i === 1 ? night({ color: 0x2c44a8 }) : copper(), 0, 0, 0, [0, 0, a - 0.75]))),
    mesh(new THREE.CylinderGeometry(0.07, 0.16, 1.5, 32), copper({ color: 0xa9633c }), 0, -1.05, 0),
    mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.16, 64), lined(), 0, -1.82, 0),
  ),
  // Campana de restaurante
  hosteleria: () => group(
    mesh(new THREE.SphereGeometry(1.46, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2), lined(), 0, -0.62),
    mesh(ring(1.48, 0.07), light(), 0, -0.62, 0, [Math.PI / 2, 0, 0]),
    mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.2, 24), copper(), 0, 0.9),
    mesh(new THREE.SphereGeometry(0.17, 32, 24), light(), 0, 1.1),
    mesh(new THREE.CylinderGeometry(1.98, 1.72, 0.16, 96), night(), 0, -0.82),
    mesh(ring(1.98, 0.045), copper(), 0, -0.75, 0, [Math.PI / 2, 0, 0]),
  ),
};
