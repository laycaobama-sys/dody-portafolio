import * as THREE from 'three';

/** Estudio de luz: paneles cálidos y fríos que se reflejan en el metal. */
export function studioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x07080f);
  const panel = (w: number, h: number, x: number, y: number, z: number, color: number, k: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  panel(3.2, 9, -6, 2, 5, 0xfff0dc, 9);
  panel(1.1, 9, 5.5, 1, 5, 0xffe2c0, 12);
  panel(9, 1.6, 0, 7, 3, 0xffffff, 8);
  // Relleno frontal suave: sin él, las caras planas se ven negras de frente.
  panel(7, 5, 0.6, 1.6, 10, 0xffdcb8, 0.95);
  panel(2.4, 1.4, -1.6, 2.2, 9.5, 0xfff3e2, 2.4);
  panel(8, 2, 0, -6, 4, 0x8c5a3a, 2.2);
  panel(3, 8, 8, 0, -3, 0x4c62d8, 3.4);
  panel(3, 8, -8, 0, -4, 0x3346b4, 2.6);
  const g = new THREE.PMREMGenerator(renderer);
  const t = g.fromScene(s, 0.03).texture;
  g.dispose();
  return t;
}

/** Grabado: líneas finas, algo irregulares, como las del logotipo de la tarjeta. */
export function engraving(lines = 16, shift = 5): THREE.Texture {
  const n = 1024;
  const slant = shift / lines; // desplazamiento múltiplo del paso: la textura se repite sin costuras
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, n, n);
  const step = n / lines;
  for (let i = -lines; i < lines * 2; i++) {
    for (const [o, col, w] of [[0, '#2a2a2a', step * 0.3], [step * 0.42, '#d8d8d8', step * 0.22]] as const) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      for (let y = 0; y <= n; y += 16) {
        const x = i * step + o + y * slant + Math.sin((y / n) * Math.PI * 6) * 1.2;
        if (y === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export const copper = (o: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color: 0xd08a5b, metalness: 1, roughness: 0.27, envMapIntensity: 1.15, clearcoat: 0.35, clearcoatRoughness: 0.25, ...o });
export const night = (o: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color: 0x16224a, metalness: 0.35, roughness: 0.32, envMapIntensity: 1.1, clearcoat: 1, clearcoatRoughness: 0.12, ...o });

type P = [number, number];
/** Coordenadas en píxeles de la tarjeta original (centro 606, 312). */
const U = (p: P): P => [(p[0] - 606) / 100, (312 - p[1]) / 100];

class Pen {
  constructor(private s: THREE.Path) {}
  m(x: number, y: number) { const [a, b] = U([x, y]); this.s.moveTo(a, b); return this; }
  l(x: number, y: number) { const [a, b] = U([x, y]); this.s.lineTo(a, b); return this; }
  c(a: P, b: P, e: P) {
    const [x1, y1] = U(a), [x2, y2] = U(b), [x, y] = U(e);
    this.s.bezierCurveTo(x1, y1, x2, y2, x, y);
    return this;
  }
}

export function letterShapes(): THREE.Shape[] {
  const d = new THREE.Shape();
  new Pen(d).m(377, 150).l(530, 150).c([652, 150], [730, 214], [730, 312]).c([730, 411], [652, 475], [530, 475]).l(377, 475).l(377, 466)
    .c([406, 462], [421, 446], [421, 418]).l(421, 207).c([421, 179], [406, 163], [377, 159]).l(377, 150);
  const h = new THREE.Path();
  new Pen(h).m(485, 190).l(485, 436).c([485, 456], [497, 464], [522, 464]).c([612, 464], [657, 404], [657, 312]).c([657, 221], [612, 161], [522, 161]).c([497, 161], [485, 170], [485, 190]);
  d.holes.push(h);
  const i = new THREE.Shape();
  new Pen(i).m(708, 150).l(836, 150).l(836, 159).c([811, 163], [797, 179], [797, 207]).l(797, 418).c([797, 446], [811, 462], [836, 466]).l(836, 475).l(708, 475).l(708, 466)
    .c([733, 462], [747, 446], [747, 418]).l(747, 207).c([747, 179], [733, 163], [708, 159]).l(708, 150);
  return [d, i];
}

/** Trazo que cruza las letras: un tubo que se afina en los extremos. */
export function swoosh(seg = 160, rad = 14): THREE.BufferGeometry {
  const pts = ([[432, 470, 0.3], [455, 436, 0.36], [505, 398, 0.44], [580, 368, 0.48], [655, 345, 0.5], [720, 312, 0.5], [775, 290, 0.5], [822, 286, 0.44], [850, 304, 0.3], [852, 330, 0.12], [822, 360, -0.1]] as [number, number, number][])
    .map(([x, y, z]) => new THREE.Vector3(...U([x, y]), z));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const fr = curve.computeFrenetFrames(seg, false);
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = curve.getPointAt(t);
    const r = 0.01 + 0.052 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 0.75);
    const N = fr.normals[i]!, B = fr.binormals[i]!;
    for (let j = 0; j <= rad; j++) {
      const a = (j / rad) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const n = new THREE.Vector3().addScaledVector(N, c).addScaledVector(B, s);
      pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
      nor.push(n.x, n.y, n.z);
      uv.push(t * 6, j / rad);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) {
    const a = i * (rad + 1) + j, b = a + rad + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

export function monogram(): THREE.Group {
  const g = new THREE.Group();
  const bump = engraving(16, 5);
  const face = copper({ bumpMap: bump, bumpScale: 2.2, roughness: 0.3 });
  const side = copper({ color: 0xa9633c, roughness: 0.22 });
  const geo = new THREE.ExtrudeGeometry(letterShapes(), { depth: 0.46, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.045, bevelOffset: -0.025, bevelSegments: 6, curveSegments: 72 });
  geo.translate(0, 0, -0.23);
  // Curvatura óptica: las caras reflejan un degradado, como metal pulido a mano.
  const P = geo.attributes.position!, N = geo.attributes.normal!;
  const v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    if (Math.abs(N.getZ(i)) < 0.98) continue;
    v.set(P.getX(i) * 0.2, P.getY(i) * 0.3 + P.getX(i) * 0.06, Math.sign(N.getZ(i))).normalize();
    N.setXYZ(i, v.x, v.y, v.z);
  }
  g.add(new THREE.Mesh(geo, [face, side]));
  g.add(new THREE.Mesh(swoosh(), copper({ color: 0xf0c49a, roughness: 0.14 })));
  return g;
}
