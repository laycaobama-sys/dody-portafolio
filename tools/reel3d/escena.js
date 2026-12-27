// Reel «Cerrado»: un cartel que cuelga en la puerta de tu web. Todo se dibuja a partir del segundo t, así que cualquier fotograma se puede repetir igual.
import * as THREE from 'three';
import { copper, engraving, letterShapes, studioEnv, swoosh } from '../../src/three/copper.ts';
import { azar, bokeh, clave, inn, io, io3, lim, losa, mapaRugosidad, mez, motor, muelle, out, out3, placa, rotulo, rrect, texto, tr } from './motor.js';
import { actoUno, aviso, bloqueo, lienzoTextura, PH, PW, tarjetaGoogle, tarjetaWhatsapp, webNueva } from './pantallas.js';
import letras from './letras.json';

export const DUR = 28.5;
await Promise.all([['Titulo', 'titulo.woff2'], ['Cursiva', 'cursiva.woff2'], ['Hanken', '../../public/fonts/hanken.woff2']].map(async ([n, f]) => document.fonts.add(await new FontFace(n, `url(${new URL(f, import.meta.url)})`, n === 'Hanken' ? { weight: '100 900' } : {}).load())));

const m = motor(), { scene, cam, hud, lente, post, renderer } = m;
scene.environment = studioEnv(renderer);
const lin = (h) => new THREE.Color(h);
const malla = (g, mat, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, mat); k.position.set(x, y, z); return k; };
const grupo = (...a) => { const g = new THREE.Group(); if (a.length) g.add(...a); return g; };

/* Luz */
const sol = new THREE.DirectionalLight(0xfff0dc, 2.4), contra = new THREE.DirectionalLight(0x5f78ff, 2.2), punto = new THREE.PointLight(0xffb877, 0, 60, 1.4);
sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 6, bottom: -6, near: 1, far: 40 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.012; sol.shadow.radius = 2;
contra.position.set(6, 2, -5); scene.add(sol, sol.target, contra, punto);
const solBase = new THREE.Vector3(-5, 7, 10);

/* Fondo: noche azul con las luces de la calle desenfocadas */
const uF = { calor: { value: 0 }, centro: { value: new THREE.Vector2(0.5, 0.6) }, fuerza: { value: 1 } };
const fondo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: uF, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `uniform float calor,fuerza;uniform vec2 centro;varying vec2 vUv;void main(){vec2 d=(vUv-centro)*vec2(.75,1.);float r=length(d);vec3 a=mix(vec3(.0095,.02,.082),vec3(.19,.07,.02),calor),b=vec3(.0014,.002,.008);
    vec3 c=mix(b,a,exp(-r*r*6.5))+mix(vec3(.03,.011,.004),vec3(.02,.03,.12),calor)*exp(-pow(length((vUv-vec2(.92,.08))*vec2(.8,1.)),2.)*7.);gl_FragColor=vec4(c*fuerza,1.);}` }));
fondo.frustumCulled = false; fondo.renderOrder = -10; scene.add(fondo);
const TON = [0xffa845, 0xffb65c, 0xffd59a, 0x5a78ff, 0xffb04a, 0xffc070];
const calle = bokeh(72, 5, [-13, 13, -14, 9, -34, -14, 0.8], TON), cerca = bokeh(6, 21, [-3.4, 3.4, -6, 0, 5, 8, 0.4], [0xffb04a, 0xffc98a]); calle.renderOrder = -9; cerca.renderOrder = 50; scene.add(calle, cerca);

/* ---------- El cartel ---------- */
const rug = mapaRugosidad(3, 0.62, 0.5), rug2 = mapaRugosidad(11, 0.55, 0.7, 420);
rug.repeat.set(0.4, 0.4); rug2.repeat.set(0.35, 0.35);
const mLetra = copper({ color: 0xe0a070, roughness: 0.3, roughnessMap: rug, envMapIntensity: 1.35 }), mNombre = copper({ color: 0xffcfa6, roughness: 0.4, roughnessMap: rug, envMapIntensity: 1.5, emissive: 0x8a4a22, emissiveIntensity: 0.32 }), mMarco = copper({ color: 0xb87448, roughness: 0.42, roughnessMap: rug, envMapIntensity: 1.2 });
const mEsmalte = new THREE.MeshPhysicalMaterial({ color: 0x060d2b, metalness: 0.1, roughness: 0.5, roughnessMap: rug2, bumpMap: rug2, bumpScale: 0.5, specularIntensity: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.16, clearcoatRoughnessMap: rug2, envMapIntensity: 0.42 });
const mCadena = copper({ color: 0xa8683f, roughness: 0.34, envMapIntensity: 1.2 });
const SW = 4.7, SH = 2.02, cartel = grupo(), giro = grupo(); cartel.add(giro);
function decal(txt, w) {
  const { c, g, t } = lienzoTextura(1024, 200); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 200); g.fillStyle = '#fff'; g.font = '500 128px Cursiva'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 512, 100);
  t.colorSpace = THREE.NoColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, w * c.height / c.width), copper({ color: 0xffcfa6, roughness: 0.42, emissive: 0x8a4a22, emissiveIntensity: 0.32, alphaMap: t, transparent: true, depthWrite: false, envMapIntensity: 1.5, polygonOffset: true, polygonOffsetFactor: -2 }));
}
let centroO;
{
  const tabla = malla(losa(SW, SH, 0.3, 0.16, 0.03), mEsmalte); tabla.castShadow = tabla.receiveShadow = true;
  const aro = rrect(SW + 0.06, SH + 0.06, 0.33); aro.holes.push(rrect(SW - 0.2, SH - 0.2, 0.2, THREE.Path));
  const gm = new THREE.ExtrudeGeometry(aro, { depth: 0.17, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelOffset: -0.02, bevelSegments: 4, curveSegments: 18 }); gm.translate(0, 0, -0.085);
  const marco = malla(gm, mMarco); marco.castShadow = marco.receiveShadow = true; giro.add(tabla, marco);
  [['CERRADO', 'vuelva mañana', 0], ['ABIERTO', 'a todas horas', Math.PI]].forEach(([a, b, r], i) => {
    const cara = grupo(), { g, centros, ancho } = rotulo(letras, a, i ? 0.7 : 0.64, mNombre, { fondo: 0.075, bisel: 0.017, sep: i ? 0.075 : 0.035 }); const esc = 4.0 / ancho; g.scale.set(esc, esc * 1.06, 1); centros.forEach((c, k) => { centros[k] = c * esc; }); g.position.set(0, 0.2, 0.085); const d = decal(b, 2.5); d.position.set(0, -0.56, 0.084); d.receiveShadow = true;
    for (const x of [-2.09, 2.09]) for (const y of [-0.75, 0.75]) { const s = malla(new THREE.SphereGeometry(0.07, 24, 12, 0, 6.3, 0, 1.5), mLetra, x, y, 0.075); s.rotation.x = Math.PI / 2; s.castShadow = true; cara.add(s); }
    cara.add(g, d); cara.rotation.y = r; giro.add(cara); centroO = new THREE.Vector3(centros[6] + (i ? 0 : 0), 0.2, 0.1); if (!i) giro.userData.oC = centroO.clone(); else giro.userData.oA = centroO.clone();
  });
  // Cadena: eslabones reales, girados uno sí y otro no
  const esl = new THREE.TorusGeometry(0.075, 0.02, 10, 22); esl.scale(1, 1.5, 1); const A = new THREE.Vector3(0, 3.5, 0), pts = [];
  for (const s of [-1, 1]) { const B = new THREE.Vector3(s * 1.95, SH / 2 + 0.13, 0), dir = A.clone().sub(B), n = Math.round(dir.length() / 0.178); for (let i = 0; i <= n; i++) pts.push([B.clone().addScaledVector(dir, i / n), dir.clone().normalize(), i % 2]);
    const arg = malla(new THREE.TorusGeometry(0.1, 0.026, 12, 28), mMarco, s * 1.95, SH / 2 + 0.07, 0); arg.castShadow = true; giro.add(arg); }
  const im = new THREE.InstancedMesh(esl, mCadena, pts.length + 26), o = new THREE.Object3D(), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  for (let i = 0; i < 26; i++) pts.push([new THREE.Vector3(0, 3.55 + i * 0.178, 0), Y, i % 2]);
  pts.forEach(([p, d, k], i) => { o.position.copy(p); o.quaternion.setFromUnitVectors(Y, d).multiply(q.setFromAxisAngle(Y, k * Math.PI / 2 + 0.3)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = true; im.frustumCulled = false; giro.add(im);
}
const PIV = 7; // el cartel se balancea desde muy arriba
const balanceo = grupo(cartel); cartel.position.y = -PIV; balanceo.position.y = PIV; const mundoCartel = grupo(balanceo); scene.add(mundoCartel);

/* ---------- El móvil ---------- */
const pantalla = lienzoTextura(PW, PH), mTitanio = copper({ color: 0xb9794f, roughness: 0.36, roughnessMap: rug, envMapIntensity: 1.1 }), mNegro = new THREE.MeshPhysicalMaterial({ color: 0x020309, roughness: 0.08, clearcoat: 1, envMapIntensity: 0.8 });
const luzPantalla = (t, k = 1) => new THREE.MeshPhysicalMaterial({ color: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: k, roughness: 0.2, envMapIntensity: 0.1, clearcoat: 0.35, clearcoatRoughness: 0.04, specularIntensity: 0.35 });
const movil = grupo(), mPant = luzPantalla(pantalla.t, 0.95);
{
  const cuerpo = malla(losa(3.14, 6.54, 0.52, 0.34, 0.075, 7), mTitanio), cristal = malla(placa(3.03, 6.43, 0.47), mNegro, 0, 0, 0.1715), p = malla(placa(2.9, 6.3, 0.41), mPant, 0, 0, 0.1735);
  cuerpo.castShadow = true; movil.add(cuerpo, cristal, p);
  for (const [x, y, l] of [[1.575, 0.95, 0.86], [-1.575, 1.5, 0.3], [-1.575, 0.98, 0.5], [-1.575, 0.36, 0.5]]) movil.add(malla(losa(0.05, l, 0.022, 0.12, 0.012, 3), mTitanio, x, y));
}
const capas = [];
function capa(w, h, r, cw, ch, pinta, brillo = 0.95) {
  const L = lienzoTextura(cw, ch); pinta(L.g, cw, ch); L.t.needsUpdate = true;
  const canto = malla(losa(w + 0.03, h + 0.03, r + 0.015, 0.075, 0.024, 4), mLetra), cara = malla(placa(w, h, r), luzPantalla(L.t, brillo), 0, 0, 0.0385), g = grupo(canto, cara); canto.castShadow = true; cara.receiveShadow = true; return g;
}
capas.push(capa(2.9, 6.3, 0.41, PW, PH, (g) => webNueva(g)), capa(3.35, 1.86, 0.2, 860, 478, tarjetaGoogle), capa(3.05, 1.62, 0.2, 780, 414, tarjetaWhatsapp));
const avisos = [['Nueva cita', 'Corte y color · mañana, 10:30', '23:51'], ['Nueva cita', 'Barba · mañana, 12:00', '01:20'], ['Mensaje nuevo', '¿Tenéis hueco el sábado?', '03:06']].map((d) => capa(3.75, 0.98, 0.28, 940, 246, (g, w, h) => aviso(g, w, h, d), 1.05));
const mundoMovil = grupo(movil, ...avisos); movil.add(...capas); scene.add(mundoMovil);

/* ---------- El logotipo ---------- */
const [fD, fI] = letterShapes(), grab = engraving(16, 5);
const mCara = copper({ bumpMap: grab, bumpScale: 2.2, roughness: 0.3 }), mLado = copper({ color: 0xa9633c, roughness: 0.22 }), mTrazo = copper({ color: 0xf0c49a, roughness: 0.14 });
function letra(s) {
  const g = new THREE.ExtrudeGeometry([s], { depth: 0.46, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.045, bevelOffset: -0.025, bevelSegments: 6, curveSegments: 64 }); g.translate(0, 0, -0.23);
  const P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { if (Math.abs(N.getZ(i)) < 0.98) continue; v.set(P.getX(i) * 0.2, P.getY(i) * 0.3 + P.getX(i) * 0.06, Math.sign(N.getZ(i))).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
const gD = letra(fD), gI = letra(fI), gT = swoosh(240, 18), nT = gT.index.count;
const logo = () => { const D = malla(gD, [mCara, mLado]), I = malla(gI, [mCara, mLado]), T = malla(gT, mTrazo); for (const k of [D, I, T]) k.castShadow = k.receiveShadow = true; return Object.assign(grupo(D, I, T), { D, I, T }); };
const marca = logo(), reflejo = logo(), espejo = grupo(reflejo); espejo.scale.y = -1; espejo.position.y = -3.66;
reflejo.traverse((o) => { o.castShadow = false; });
const suelo = malla(new THREE.PlaneGeometry(60, 40), new THREE.ShaderMaterial({ transparent: true, toneMapped: false, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float r=length(p.xy*vec2(.8,1.));gl_FragColor=vec4(vec3(.004,.007,.024)+vec3(.006,.01,.036)*exp(-r*r*.09),mix(.74,1.,smoothstep(0.,5.,-p.y))*(1.-smoothstep(-1.6,2.6,p.y)));}' }), 0, -1.83, 0); suelo.rotation.x = -Math.PI / 2;
const mundoLogo = grupo(marca, espejo, suelo); scene.add(mundoLogo);
/* Chispas del choque */
const NC = 150, chispas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: lin(0xffa860).multiplyScalar(5), toneMapped: false }), NC), rc = azar(77), vc = Array.from({ length: NC }, () => { const a = rc() * 6.283, e = rc() * 1.5 - 0.35, v = 2.5 + rc() ** 2 * 11; return [Math.cos(a) * v, Math.sin(a) * v * 0.8 + e * 2, (rc() - 0.35) * v * 0.9, 0.006 + rc() ** 3 * 0.026, 0.5 + rc() * 0.9]; });
chispas.frustumCulled = false; mundoLogo.add(chispas);
/* Botón final */
const boton = grupo();
{
  const w = 3.5, h = 0.74, L = lienzoTextura(1400, 296), g = L.g; g.fillStyle = '#000'; g.fillRect(0, 0, 1400, 296); g.fillStyle = '#fff'; g.font = '760 118px Hanken'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Escríbeme «\u200aABIERTO\u2009»', 700, 154); L.t.colorSpace = THREE.NoColorSpace;
  const c = malla(losa(w, h, h / 2, 0.24, 0.07, 8), copper({ color: 0xba7544, roughness: 0.56, roughnessMap: rug, envMapIntensity: 0.5 })), t = malla(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x050200, alphaMap: L.t, transparent: true, depthWrite: false, toneMapped: false }), 0, 0, 0.124); c.castShadow = true; c.material.envMap = scene.environment; c.material.envMapIntensity = 0.55; c.material.envMapRotation.set(0, 0.5, 0); boton.add(c, t);
}
scene.add(boton);

/* ---------- Tiempos ---------- */
export const T = { a: 0, b: 3.5, c: 9.4, choque: 10.0, d: 12.2, e: 17.2, f: 19.7, giro: 20.5, g: 23.6 };
const L1 = [12.8, 14.2, 15.6], AV = [17.7, 18.22, 18.75], FIN = T.g;
const X = (c, o) => texto(hud, c, o);
const textos = [
  X('Tu negocio está|abierto.', { y: -170, tam: 124, t0: -0.42, t1: 2.55, sale: 0.24 }), X('Tu web, *no.*', { y: -425, tam: 180, t0: 1.25, t1: 2.6, sale: 0.24, paso: 0.12 }),
  X('Son las 23:47.|Alguien te *busca.*', { y: 655, tam: 104, t0: 3.85, t1: 5.95 }), X('Y se encuentra|*esto.*', { y: 655, tam: 108, t0: 6.35, t1: 8.05 }), X('Adiós, *cliente.*', { y: 655, tam: 132, t0: 8.5, t1: 9.15, sale: 0.22, dur: 0.5 }),
  X('Eso lo arreglo *yo.*', { y: -345, tam: 122, t0: 10.4, t1: 11.42 }),
  X('Una web|*a tu medida.*', { y: 630, tam: 134, t0: L1[0], t1: L1[1] - 0.2, sale: 0.22 }), X('Lista para|*Google.*', { y: 630, tam: 134, t0: L1[1], t1: L1[2] - 0.2, sale: 0.22 }), X('Citas por|*WhatsApp.*', { y: 630, tam: 134, t0: L1[2], t1: 16.85, sale: 0.22 }),
  X('Y tú,|*durmiendo.*', { y: 640, tam: 142, t0: 17.45, t1: 19.08, sale: 0.2 }),
  X('Tu web, abierta|*siempre.*', { y: -335, tam: 138, t0: T.giro + 0.35, t1: 23.0 }),
  X('Ibraguimov *Studio*', { y: -30, tam: 106, t0: FIN + 0.75 }), X('y te digo qué mejoraría|primero en tu web', { y: -446, tam: 48, fuente: 'Hanken', peso: 520, color: 0xd9dbea, alto: 1.24, t0: FIN + 1.55, paso: 0.035, esp: 0 }), X('ibraguimovstudio.com', { y: -566, tam: 40, fuente: 'Hanken', peso: 600, color: 0xf0bd92, t0: FIN + 1.85, esp: 0 }),
  X('Negocio de ejemplo', { y: 440, tam: 29, fuente: 'Hanken', peso: 520, color: 0xaab0cc, t0: 12.95, t1: 16.8, esp: 0 }), X('Avisos de ejemplo', { y: 452, tam: 29, fuente: 'Hanken', peso: 520, color: 0xaab0cc, t0: 17.95, t1: 19.1, sale: 0.2, esp: 0 }),
];
export const golpes = { letras: T.choque, capas: L1, avisos: AV, giro: T.giro };

const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
const mira = (px, py, pz, tx, ty, tz, rz = 0) => { cam.position.set(px, py, pz); cam.up.set(Math.sin(rz), Math.cos(rz), 0); cam.lookAt(tx, ty, tz); };
const temblor = (t, k) => { cam.position.x += k * (Math.sin(t * 61) + Math.sin(t * 43 + 1)) * 0.5; cam.position.y += k * (Math.sin(t * 53 + 2) + Math.sin(t * 37)) * 0.5; };
const flota = (t, k = 1) => { cam.position.x += Math.sin(t * 0.9) * 0.09 * k; cam.position.y += Math.sin(t * 0.7 + 1) * 0.07 * k; };
let calor = 0;

function mueve(t) {
  for (const f of textos) f(t);
  const enCartel = t < T.b || (t >= 19.35 && t < T.g), enMovil = (t >= T.b && t < T.c + 0.02) || (t >= T.d && t < 20.1), enLogo = (t >= T.c && t < T.d) || t >= T.g;
  mundoCartel.visible = enCartel; mundoMovil.visible = enMovil; mundoLogo.visible = enLogo; boton.visible = t >= T.g; chispas.visible = false; suelo.visible = espejo.visible = t >= T.g || t >= T.c; for (const a of avisos) a.visible = false; for (const c of capas) c.visible = false;
  mundoCartel.position.set(0, 0, 0); mundoMovil.position.set(0, 0, 0); mundoLogo.position.set(0, 0, 0); mundoLogo.scale.setScalar(1);
  punto.intensity = 0; calor = 0; cam.fov = 28; lente.apertura = 0.05; scene.environmentIntensity = 1; uF.fuerza.value = 1; uF.centro.value.set(0.5, 0.64); calle.position.set(0, 0, 0); cerca.visible = !enMovil && t < T.g; cerca.position.set(0, 0, 0);
  sol.intensity = 2.4; contra.intensity = 2.2; let giroLuz = 0, velo = 0, brillo = 0.34;

  if (t < T.b) { // 1 · CERRADO
    const amort = Math.exp(-t * 0.42); balanceo.rotation.z = 0.05 * amort * Math.cos(t * 2.3 + 0.5); balanceo.rotation.x = 0.03 * amort * Math.sin(t * 2 + 1.2); giro.rotation.set(0, 0.34 * amort * Math.sin(t * 1.55 + 1.5) - 0.02, 0);
    const e = out(tr(t, -0.25, 1.5)), z = inn(tr(t, 2.72, 3.5)), oc = giro.userData.oC; mundoCartel.updateMatrixWorld(true); v1.copy(oc).applyMatrix4(giro.matrixWorld);
    const px = mez(-3.2, 0.35, e), py = mez(-0.4, -1.95, e), pz = mez(12.6, 19.9, e) - t * 0.42;
    mira(mez(px, v1.x, io3(tr(t, 2.72, 3.4))), mez(py, v1.y, io3(tr(t, 2.72, 3.4))), mez(pz, v1.z + 0.42, z), mez(mez(-0.15, 0, e), v1.x, io3(tr(t, 2.72, 3.36))), mez(mez(-0.7, -1.9, e), v1.y, io3(tr(t, 2.72, 3.36))), 0, mez(0.07, 0, e));
    flota(t, 1 - z); v2.set(0, 0, 0.1); lente.foco = Math.max(0.3, cam.position.z - 0.1); lente.apertura = mez(0.09, 0.05, z); giroLuz = mez(-0.35, 0.55, tr(t, 0, 3) * 0.8); velo = inn(tr(t, 3.3, 3.5));
    calle.position.x = -t * 0.35; uF.centro.value.set(0.5, 0.68);
  } else if (t < T.c) { // 2 · Buscan, no carga y se van
    const e = out(tr(t, T.b - 0.05, T.b + 1.15)), k = tr(t, T.b, T.c), cae = inn(tr(t, 8.95, T.c));
    const zoom = clave(t, [[4.0, 0], [4.7, 1, io3], [5.25, 1], [5.75, 0.25, io3], [6.2, 0.55, io3], [7.2, 0.8, io3], [7.9, 0.2, io3], [8.5, 0.55, out3], [9.3, 0.7]]), fy = clave(t, [[4, 0], [4.7, 0.35, io3], [5.4, 0.2], [6.1, 0.9, io3], [7.3, 0.35, io3], [8, 0, io3], [8.5, 0.35, io3]]);
    movil.rotation.set(mez(0.5, -0.05, e) + Math.sin(t * 0.8) * 0.02 - cae * 1.3, mez(-2.5, clave(t, [[4.6, -0.24], [6, 0.2, io3], [7.4, -0.16, io3], [8.6, 0.12, io3]]), e), mez(-0.45, clave(t, [[4.6, 0.045], [6.2, -0.035, io3], [8.4, 0.03, io3]]), e) + cae * 0.9); movil.position.set(0, mez(-5.5, -1.5, e) - cae * 5, mez(-9, 0, e) - cae * 26);
    const d = mez(16.6, 14.3, zoom); mira(0.15, mez(0, -0.2, zoom), d, 0, mez(0, -0.12, zoom), 0); cam.position.y += fy * 0.12; flota(t, 0.8);
    temblor(t, 0.16 * Math.exp(-Math.max(0, t - 7.35) * 9) * (t > 7.35)); lente.foco = Math.max(1, cam.position.z - 0.2 - movil.position.z * 1); lente.apertura = 0.07; giroLuz = mez(-0.5, 0.7, k); velo = Math.max(1 - tr(t, T.b, T.b + 0.22), inn(tr(t, 9.15, T.c))); calle.position.set(2 - k * 3, 0, 0);
  } else if (t < T.d) { // 3 · El logotipo encaja de un golpe
    const a = tr(t, T.c - 0.05, T.choque) ** 2.3, s = t - T.choque, f = s > 0 ? Math.exp(-s * 5) : 0; const { D, I, T: Z } = marca;
    D.position.set(mez(1.35, 0, a), mez(1.7, 0, a), mez(9, 0, a)); D.rotation.set(mez(-0.8, 0, a), mez(-1.15, 0, a), mez(0.5, 0, a)); I.position.set(mez(0.1, 0, a), mez(-1.7, 0, a), mez(9.5, 0, a)); I.rotation.set(mez(1, 0, a), mez(1.1, 0, a), mez(-0.6, 0, a));
    if (s > 0) { D.position.x = 0.05 * f * Math.sin(s * 46); I.position.x = -0.05 * f * Math.sin(s * 46); } const q = io3(tr(t, T.choque + 0.12, T.choque + 0.78)); Z.visible = q > 0.004; gT.setDrawRange(0, Math.floor((nT * q) / 6) * 6);
    marca.rotation.set(0, mez(-0.34, 0.2, out3(tr(t, T.choque, T.d))), 0); copia();
    const ir = inn(tr(t, 11.55, T.d + 0.02)), z0 = mez(22.4, 20.6, out(tr(t, T.choque, 11.6))); mira(mez(0.1, -0.35, io3(tr(t, 11.5, 12.05))), mez(-0.6, 0, io3(tr(t, 11.5, 12.05))), mez(z0, -0.4, ir), mez(0, -0.35, io3(tr(t, 11.5, 12.05))), mez(-1.7, 0, io3(tr(t, 11.5, 12))), -8); flota(t, 0.6 * (1 - ir)); temblor(t, 0.22 * f); lente.foco = Math.max(0.6, cam.position.z - 0.2); lente.apertura = 0.055;
    punto.position.set(mez(-6, 7, tr(t, T.choque, 11.6)), 1.6, 4.5); punto.intensity = 160 * f + 46 * lim(s * 3) + (s < 0 ? 70 : 0); punto.color.set(0xffb877); giroLuz = mez(-1.3, 0.6, out3(tr(t, T.choque - 0.1, 11.8))); velo = 1 - tr(t, T.c, T.c + 0.18); brillo = 0.34 + f * 0.6; uF.fuerza.value = 0.7 + f * 1.4; uF.centro.value.set(0.5, 0.56);
    if (s > 0 && s < 1.5) { chispas.visible = true; const o = mueve.o; vc.forEach(([x, y, z, r, vida], i) => { const fr = (1 - Math.exp(-s * 2.6)) / 2.6, v = lim(1 - s / vida); o.position.set(x * fr + 0.9, y * fr - 2.2 * s * s, z * fr + 0.5); o.scale.setScalar(r * v); o.updateMatrix(); chispas.setMatrixAt(i, o.matrix); }); chispas.instanceMatrix.needsUpdate = true; }
  } else if (t < 19.35) solucion(t);
  else if (t < T.g) { // 5 · Gira y abre
    if (t < 20.1) solucion(t); const w = io(tr(t, 19.35, 20.05)); mundoMovil.position.x = -8 * w; mundoCartel.position.x = 7.6 * (1 - w);
    const s = t - T.giro, ab = muelle(s, 0.92, 3.4), en = Math.exp(-Math.max(0, t - 20) * 1.5), on = lim(s / 0.42) * (0.82 + 0.18 * lim((s - 0.5) * 3));
    balanceo.rotation.z = -0.13 * Math.cos((t - 19.9) * 3.1) * en * lim((t - 19.4) * 3); balanceo.rotation.x = 0.03 * Math.sin((t - 20) * 2.6) * en; giro.rotation.set(0, -0.16 * tr(t, 20.1, T.giro) + (s > 0 ? (Math.PI + 0.16) * ab : 0), 0);
    calor = on; const z = inn(tr(t, 22.85, T.g)), oa = giro.userData.oA; mundoCartel.updateMatrixWorld(true); v1.set(-oa.x, oa.y, -oa.z).applyMatrix4(giro.matrixWorld); const kk = io3(tr(t, 22.85, 23.5));
    const pz = mez(20.8, 19.2, out3(tr(t, T.giro, 22.9))); mira(mez(0.235, mez(0.2 - 0.5 * tr(t, 20, 23), v1.x, kk), w), mez(0.15, mez(-1.75, v1.y, kk), w), mez(17.08, mez(pz, v1.z + 0.42, z), w), mez(0, v1.x, kk), mez(-0.033, mez(-1.7, v1.y, kk), w), 0); flota(t, mez(0.9, 1 - z, w)); lente.foco = Math.max(0.3, cam.position.z - 0.1); lente.apertura = mez(0.05, 0.08 * (1 - z) + 0.03, w);
    if (s > 0) { punto.position.set(-4.5, 4.6, 4.6); punto.color.set(0xffa95e); punto.intensity = 85 * on; } else { punto.position.set(-3, 2, 5); punto.color.set(0xffb877); punto.intensity = 26 * (1 - w); } giroLuz = mez(-0.4, 0.9, tr(t, 19.6, 23)) * w; brillo = 0.34 + 0.02 * w + 0.22 * on; uF.centro.value.set(0.5, mez(0.5, 0.66, w)); uF.fuerza.value = 1 + on * 0.25; velo = inn(tr(t, 23.4, T.g)); calle.position.x = mez(-1, -(t - 20) * 0.3, w);
  } else { // 6 · Firma
    const s = t - T.g, e = out(tr(s, 0, 1.3)); const { D, I, T: Z } = marca; D.position.set(0, 0, 0); I.position.set(0, 0, 0); D.rotation.set(0, 0, 0); I.rotation.set(0, 0, 0); Z.visible = s > 0.3; gT.setDrawRange(0, Math.floor((nT * io3(tr(s, 0.3, 1.1))) / 6) * 6);
    suelo.visible = espejo.visible = false; mundoLogo.position.set(0, 1.72, 0); mundoLogo.scale.setScalar(0.7); marca.rotation.set(0.02, mez(-1.5, -0.12, e) + 0.3 * tr(s, 1, 4), 0); copia();
    mira(0, mez(0.7, 0, e), mez(11, 15, e) - s * 0.12, 0, mez(1.4, 0, e), 0); flota(t, 0.5); lente.foco = cam.position.z; lente.apertura = 0.04; giroLuz = mez(-1.4, 0.9, out3(tr(s, 0, 3.6))); velo = 1 - tr(s, 0, 0.28); uF.centro.value.set(0.5, 0.72); punto.position.set(mez(-5, 5, tr(s, 0.4, 3.4)), 3, 5); punto.color.set(0xffc48c); punto.intensity = 40; calor = 0.12;
    const b = muelle(s - 1.15, 1.2, 5.5); boton.position.set(0, -0.99 - (1 - b) * 1.2, 0.2); boton.scale.setScalar(Math.max(0.001, mez(0.5, 1, b) * lim((s - 1.15) * 7) * (1 + 0.018 * Math.max(0, Math.sin((s - 2.3) * 4.6)) * (s > 2.3)))); boton.rotation.set(mez(-0.9, -0.05, b), 0.09 * Math.sin(s * 1.3), 0);
  }
  scene.environmentRotation.set(0, giroLuz, 0); uF.calor.value = calor; const cl = 1 + calor * 1.5; calle.material.color.setRGB(cl, cl * (1 - calor * 0.12), cl * (1 - calor * 0.5)); cerca.position.x = Math.sin(t * 0.35) * 0.6; cerca.material.color.setScalar(0.16 + calor * 0.2);
  post.velo.value.set(0.0035, 0.0065, 0.026, velo); post.brillo.value = brillo;
}
mueve.o = new THREE.Object3D();
function copia() { reflejo.rotation.copy(marca.rotation); for (const k of ['D', 'I', 'T']) { reflejo[k].position.copy(marca[k].position); reflejo[k].rotation.copy(marca[k].rotation); reflejo[k].visible = marca[k].visible; } }

function solucion(t) { // 4 · La web por dentro, capa a capa, y las citas que llegan de noche
  const ent = out(tr(t, T.d - 0.02, T.d + 1)), pie = io(tr(t, 16.75, 17.65)), k = tr(t, T.d, 17);
  const tum = { x: -0.86, y: 0.16, z: 0.42 };
  movil.rotation.set(mez(mez(-2.2, tum.x, ent), -0.04, pie), mez(mez(0.9, tum.y + k * 0.22, ent), -0.14 + 0.2 * tr(t, 17.4, 19.6), pie), mez(mez(1.5, tum.z - k * 0.24, ent), 0.02, pie)); movil.position.set(mez(-0.34 * ent, 0, pie), mez(mez(-4, -1.62, ent), -1.47, pie), mez(mez(-24, 0, ent), 0, pie));
  const cierra = io3(tr(t, 16.6, 17.15));
  const alt = [[0, 0, 0.6], [-0.42, 0.62, 1.5], [-0.72, -1.35, 2.3]];
  capas.forEach((c, i) => { const s = t - L1[i], e = muelle(s, 0.95, 4.6), z = lim(e, 0, 1.2) * (1 - cierra); c.visible = s > 0 && cierra < 0.995; const [x, y, h] = alt[i]; c.position.set(x * z, y, 0.18 + h * z + Math.sin(t * 1.6 + i * 1.7) * 0.03 * z); c.scale.setScalar(i ? Math.max(0.001, lim(s * 6)) * mez(0.8, 1, lim(e)) * (1 - cierra * 0.35) : 1); c.rotation.set(0, 0, i ? (1 - lim(e)) * 0.3 + (i === 1 ? -0.035 : 0.05) * z : 0); });
  const f = clave(t, [[12.2, 0.2], [13, 0.62], [14.1, 0.62], [14.5, 1.5], [15.5, 1.5], [15.9, 2.3], [16.6, 2.3], [17.3, 0.2]]);
  const ac = clave(t, [[12.8, 0], [13.7, 0.25, io3], [14.1, 0.25], [14.7, 0.6, io3], [15.5, 0.7], [16.1, 1, io3], [16.6, 1], [17.4, 0.1, io]]);
  mira(mez(0.3, -0.35, ac), 0.15, mez(17.4, 16.2, ac) - k * 0.2, 0, mez(-0.05, 0.12, ac), 0); flota(t, 0.9);
  movil.updateMatrixWorld(); v1.set(0, 0, f).applyMatrix4(movil.matrixWorld); lente.foco = cam.position.z - v1.z; lente.apertura = mez(0.075, 0.05, pie);
  avisos.forEach((a, i) => { const s = t - AV[i], e = muelle(s, 1.15, 5), sig = AV.slice(i + 1).reduce((q, x) => q + muelle(t - x, 1.1, 6), 0); a.visible = s > 0 && t < 20.1; a.position.set(0.02 * i, -2.35 + (1 - e) * -1.6 + sig * 1.16, 0.95 + 0.12 * i + (1 - lim(e)) * 1.6); a.rotation.set(-0.05 - (1 - lim(e)) * 0.8, -0.1 + 0.16 * tr(t, 17.6, 19.6), (i % 2 ? 1 : -1) * 0.012); a.scale.setScalar(Math.max(0.001, lim(s * 8)) * mez(0.7, 1, lim(e, 0, 1.1))); });
  scene.environmentRotation.set(0, 0, 0); punto.position.set(-3, 2, 5); punto.color.set(0xffb877); punto.intensity = 26; uF.centro.value.set(0.5, mez(0.4, 0.5, pie)); calle.position.x = 1 - k * 2;
}
const vieja = scene.environmentRotation;

/** Cuántas exposiciones necesita cada momento: más donde todo corre. */
export function muestras(t, base = 16) {
  const r = (a, b) => t >= a && t < b; return Math.round(base * (r(19.3, 20.2) ? 2.6 : r(0, 0.7) || r(2.8, 4.4) || r(8.9, 10.3) || r(11.6, 13.2) || r(16.7, 17.6) || r(20.2, 21.6) || r(22.9, 24.5) ? 2.4 : 1));
}
let ultimo = '';
function pantallas(t) {
  const { g, t: tex } = pantalla; let cual = '';
  if (t >= T.b && t < T.c) { actoUno(g, t); cual = 'a' + t; } else if (t >= T.d && t < 17.1) { cual = 'w'; if (ultimo !== cual) webNueva(g); } else if (t >= 17.1 && t < 20.1) { const h = t < AV[1] ? '23:51' : t < AV[2] ? '01:20' : '03:06'; bloqueo(g, t, h); cual = 'b' + t; }
  if (cual && cual !== ultimo) tex.needsUpdate = true; ultimo = cual;
}
const luz = (u, v) => { sol.position.copy(solBase); sol.position.x += u * 2.6; sol.position.y += v * 2.6; sol.target.position.set(mundoCartel.visible ? mundoCartel.position.x : 0, 0, 0); };
export function ver(t, n) { pantallas(t); m.dibuja(t, n ?? muestras(t), mueve, luz); }
window.ver = ver;
window.foto = (t, n, q = 0.95) => { ver(t, n); return renderer.domElement.toDataURL('image/jpeg', q).slice(23); };
window.datos = { dur: DUR, T, golpes, gpu: renderer.getContext().getExtension('WEBGL_debug_renderer_info') && renderer.getContext().getParameter(37446) };
void vieja; void out3;
window.lista = true;
