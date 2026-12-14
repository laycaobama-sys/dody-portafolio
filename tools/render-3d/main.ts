import * as THREE from 'three';
import { studioEnv, monogram } from '../../src/three/copper';
import { OBJECTS } from './objects';

const SS = 2;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.setClearColor(0, 0);
document.body.append(renderer.domElement);
const env = studioEnv(renderer);
const out = document.createElement('canvas');

interface Shot { name: string; w: number; h: number; rx?: number; ry: number; rz?: number; zoom?: number }
let cur: { name: string; scene: THREE.Scene; obj: THREE.Object3D } | null = null;

function scene(name: string) {
  if (cur?.name === name) return cur;
  const s = new THREE.Scene();
  s.environment = env;
  const key = new THREE.DirectionalLight(0xfff1df, 2.2);
  key.position.set(-3, 4, 6);
  const rim = new THREE.DirectionalLight(0x5f78ff, 2.4);
  rim.position.set(5, 1, -4);
  s.add(key, rim);
  const obj = name === 'monogram' ? monogram() : OBJECTS[name]!();
  s.add(obj);
  return (cur = { name, scene: s, obj });
}

declare global { interface Window { shot: (o: Shot) => string; ready: boolean } }
window.shot = (o) => {
  const { scene: s, obj } = scene(o.name);
  renderer.setPixelRatio(1);
  renderer.setSize(o.w * SS, o.h * SS);
  const cam = new THREE.PerspectiveCamera(26, o.w / o.h, 0.1, 100);
  cam.position.set(0, 0, o.zoom ?? 11);
  obj.rotation.set(o.rx ?? 0, o.ry, o.rz ?? 0);
  renderer.render(s, cam);
  out.width = o.w;
  out.height = o.h;
  const g = out.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.clearRect(0, 0, o.w, o.h);
  g.drawImage(renderer.domElement, 0, 0, o.w, o.h);
  return out.toDataURL('image/png');
};
window.ready = true;
