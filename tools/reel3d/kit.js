// Lo que comparten todos los reels 3D: estudio de luz, fondos, fotos con pantallas vivas, móvil, logotipo y firma final.
import * as THREE from 'three';
import { copper, engraving, letterShapes, studioEnv, swoosh } from '../../src/three/copper.ts';
import { azar, io3, lim, losa, mapaRugosidad, mez, motor, muelle, out, out3, placa, rotulo, texto, tr } from './motor.js';
import { caja, lienzoTextura } from './pantallas.js';

export * from './motor.js';
export { THREE, copper, caja, lienzoTextura };
await Promise.all([['Titulo', 'titulo.woff2'], ['Cursiva', 'cursiva.woff2'], ['Hanken', '../../public/fonts/hanken.woff2']].map(async ([n, f]) => document.fonts.add(await new FontFace(n, `url(${new URL(f, import.meta.url)})`, n === 'Hanken' ? { weight: '100 900' } : {}).load())));

export const F = (p, s, f = 'Hanken') => `${p} ${s}px ${f}`;
export const txt = (g, s, x, y, font, color, al = 'left', esp = 0) => { g.font = font; g.letterSpacing = `${esp}px`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); };
export const malla = (g, mat, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, mat); k.position.set(x, y, z); return k; };
export const grupo = (...a) => { const g = new THREE.Group(); if (a.length) g.add(...a); return g; };
export const MAT = '/pack-instagram/premium/material/';
/** Segundos que hacen falta para leer una frase sin prisa. */
export const lee = (s) => s.replace(/[|*]/g, ' ').trim().split(/\s+/).length * 0.35 + 1.2;

/** Estudio blanco: grandes ventanas de luz para plástico y cristal brillantes. */
export function claroEnv(renderer, base = 0xe9eaee) {
  const s = new THREE.Scene(); s.background = new THREE.Color(base).multiplyScalar(0.72);
  const p = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  p(7, 7, 0, 8, 2, 0xffffff, 5); p(2.6, 9, -7, 1, 4, 0xffffff, 6); p(1, 9, 7, 1, 3, 0xfff1e0, 7); p(10, 3, 0, -7, 2, 0x8f8a86, 0.7); p(1.4, 10, 5, 0, -7, 0x20242f, 1); p(1.4, 10, -5, 0, -7, 0x20242f, 1);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.025).texture; g.dispose(); return t;
}

/** Monta la escena con luces, cámara con nombre propio y fondo de dos colores. */
export function estudio({ claro = false } = {}) {
  const m = motor(), { scene, cam, hud, lente, post, renderer } = m;
  const envCobre = studioEnv(renderer); scene.environment = claro ? claroEnv(renderer) : envCobre;
  const sol = new THREE.DirectionalLight(0xfff0dc, 2.4), contra = new THREE.DirectionalLight(claro ? 0xffffff : 0x5f78ff, claro ? 0.6 : 2.2), punto = new THREE.PointLight(0xffb877, 0, 60, 1.4);
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 8, bottom: -8, near: 1, far: 50 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.012; sol.shadow.radius = 2;
  contra.position.set(6, 2, -5); scene.add(sol, sol.target, contra, punto);
  const solBase = new THREE.Vector3(-5, 7, 10), blando = { v: 2.6 };
  const luz = (u, v) => { sol.position.copy(solBase).add(sol.target.position); sol.position.x += u * blando.v; sol.position.y += v * blando.v; };
  // Fondo: degradado de foco, siempre detrás de todo
  const uF = { a: { value: new THREE.Color(0x111d4a) }, b: { value: new THREE.Color(0x020308) }, c: { value: new THREE.Color(0x000000) }, centro: { value: new THREE.Vector2(0.5, 0.6) }, radio: { value: 6.5 }, centro2: { value: new THREE.Vector2(0.9, 0.08) } };
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: uF, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: 'uniform vec3 a,b,c;uniform vec2 centro,centro2;uniform float radio;varying vec2 vUv;void main(){float r=length((vUv-centro)*vec2(.75,1.)),q=length((vUv-centro2)*vec2(.8,1.));gl_FragColor=vec4(mix(b,a,exp(-r*r*radio))+c*exp(-q*q*7.),1.);}' }));
  fondo.frustumCulled = false; fondo.renderOrder = -10; scene.add(fondo);
  const mira = (px, py, pz, tx, ty, tz, rz = 0) => { cam.position.set(px, py, pz); cam.up.set(Math.sin(rz), Math.cos(rz), 0); cam.lookAt(tx, ty, tz); };
  const flota = (t, k = 1) => { cam.position.x += Math.sin(t * 0.8) * 0.09 * k; cam.position.y += Math.sin(t * 0.62 + 1) * 0.07 * k; };
  const temblor = (t, k) => { cam.position.x += k * (Math.sin(t * 61) + Math.sin(t * 43 + 1)) * 0.5; cam.position.y += k * (Math.sin(t * 53 + 2) + Math.sin(t * 37)) * 0.5; };
  const tonos = (a, b, c = 0) => { uF.a.value.set(a); uF.b.value.set(b); uF.c.value.set(c); };
  /** Frase tranquila: entra despacio y se queda el tiempo que cuesta leerla. */
  const frase = (cad, o) => texto(hud, cad, { paso: 0.09, dur: 0.95, sale: 0.45, ...o });
  return { m, scene, cam, hud, lente, post, renderer, sol, contra, punto, solBase, blando, luz, uF, fondo, tonos, mira, flota, temblor, envCobre, frase };
}
/** Deja el reel listo para el grabador. prepara(t) puede cargar imágenes; pinta(t) dibuja pantallas. */
export function listo(E, { dur, mueve, muestras = () => 1, pinta = () => {}, prepara = async () => {}, portada = dur - 1, obturador = 0.75, extra = {} }) {
  window.foto = async (t, base, q = 0.95) => { await prepara(t); pinta(t); E.m.dibuja(t, Math.max(1, Math.round(base * muestras(t))), mueve, E.luz, obturador); return E.renderer.domElement.toDataURL('image/jpeg', q).slice(23); };
  window.datos = { dur, portada, ...extra, gpu: E.renderer.getContext().getExtension('WEBGL_debug_renderer_info') && E.renderer.getContext().getParameter(37446) };
  window.lista = true;
}

/* ---------- Fotografías con vida ---------- */
const cargador = new THREE.TextureLoader();
export async function textura(url) { const t = await cargador.loadAsync(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; return t; }
/** Matriz que lleva el cuadrado 0..1 a cuatro esquinas de la foto (sup. izq., sup. der., inf. der., inf. izq.), y se invierte para el dibujo. */
export function homografia(q, m = new THREE.Matrix3()) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / d, h = (dx1 * dy3 - dx3 * dy1) / d;
  return m.set(x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1).invert();
}
/** Foto a pantalla completa. La pantalla en blanco se sustituye por una interfaz viva y su luz tiñe lo que tiene cerca. */
export function foto({ pantalla, esquinas, redondo = 0.06, aspecto = 0.46, w = 9, h = 16, prof } = {}) {
  // Profundidad pintada a mano y difuminada: lo claro está cerca. Con ella la foto se mueve por capas al desplazar la cámara.
  const L = document.createElement('canvas'); L.width = 135; L.height = 240; const pg = L.getContext('2d'); pg.fillStyle = '#808080'; pg.fillRect(0, 0, 135, 240);
  if (prof) { const Q = document.createElement('canvas'); Q.width = 135; Q.height = 240; const q = Q.getContext('2d'); q.scale(135, 240); prof(q); pg.filter = 'blur(5px)'; pg.drawImage(Q, 0, 0); }
  const tp = new THREE.CanvasTexture(L); tp.colorSpace = THREE.NoColorSpace;
  const u = { prof: { value: tp }, par: { value: new THREE.Vector2() }, a: { value: null }, a2: { value: null }, cruce: { value: 0 }, ui: { value: pantalla ?? null }, H: { value: new THREE.Matrix3() }, hay: { value: pantalla ? 1 : 0 }, on: { value: 1 }, brillo: { value: 1.15 }, luz: { value: 1 }, tinte: { value: new THREE.Color(1, 1, 1) }, sup: { value: 0 }, inf: { value: 0 }, noche: { value: new THREE.Color(0x03050d) }, halo: { value: new THREE.Color(0.55, 0.7, 1) }, hk: { value: 0 }, hc: { value: new THREE.Vector2(0.5, 0.5) }, hr: { value: 9 }, rr: { value: redondo }, asp: { value: aspecto }, op: { value: 1 }, apaga: { value: 0 }, ar: { value: 60 }, umbral: { value: new THREE.Vector2(0.3, 0.55) } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D a,a2,ui,prof;uniform vec2 par;uniform mat3 H;uniform float cruce,hay,on,brillo,luz,sup,inf,hk,hr,rr,asp,op,apaga,ar;uniform vec3 tinte,noche,halo;uniform vec2 hc,umbral;varying vec2 vUv;
    void main(){vec2 uv=vUv+par*(texture2D(prof,vUv).r-.5);vec3 f=texture2D(a,uv).rgb;if(cruce>0.)f=mix(f,texture2D(a2,uv).rgb,cruce);float lu=max(f.r,max(f.g,f.b));vec2 e=(uv-hc)*vec2(.5625,1.);
      vec3 c=f*luz*tinte+f*halo*hk*exp(-dot(e,e)*hr);if(apaga>0.){float n=min(dot(f,vec3(.34)),.1);c=mix(c,vec3(.26,.5,.95)*n*luz*.8,apaga*smoothstep(0.,.6,exp(-dot(e,e)*ar)));}
      if(hay>.5){vec3 q=H*vec3(uv.x,1.-uv.y,1.);vec2 s=q.xy/q.z;vec2 p=abs(s-.5)*vec2(asp,1.),b=vec2(asp,1.)*.5-rr;float d=length(max(p-b,0.))-rr;float w=fwidth(d);float k=(1.-smoothstep(-w,w,d))*smoothstep(umbral.x,umbral.y,lu);
        vec3 i=texture2D(ui,vec2(s.x,1.-s.y)).rgb;float r=max(0.,lu-.86);c=mix(c,mix(vec3(.004,.006,.012)+f*.012,i*brillo+f*.02,on),k);}
      float sy=gl_FragCoord.y/1920.;float g=max(sup*smoothstep(.56,.88,sy),inf*(1.-smoothstep(.1,.46,sy)));c=mix(c,noche,g);gl_FragColor=vec4(c,op);}` }));
  mesh.renderOrder = -5; if (esquinas) homografia(esquinas, u.H.value);
  return Object.assign(mesh, { u, w, h });
}
/** Motas de polvo que flotan delante de la foto: dan aire y profundidad. */
export function motas(n = 90, seed = 4, zona = [5, 9, 4], color = 0xffd9a8) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 31); gr.addColorStop(0, '#fff'); gr.addColorStop(0.6, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const r = azar(seed), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.55 }), n), o = new THREE.Object3D(), D = Array.from({ length: n }, () => [r(), r(), r(), r(), r()]);
  im.frustumCulled = false; im.renderOrder = 5;
  im.anda = (t) => { D.forEach(([a, b, z, s, f], i) => { o.position.set((((a + t * 0.012 * (f - 0.3)) % 1 + 1) % 1 - 0.5) * 2 * zona[0] + Math.sin(t * 0.5 + f * 9) * 0.16, (((b + t * 0.014 * (0.4 + f)) % 1) - 0.5) * 2 * zona[1], z * zona[2] + 0.4); o.scale.setScalar(0.012 + s ** 4 * 0.09); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; };
  return im;
}

/* ---------- Móvil y tabletas ---------- */
export const rug = mapaRugosidad(3, 0.62, 0.5); rug.repeat.set(0.4, 0.4);
export const luzPantalla = (t, k = 1) => new THREE.MeshPhysicalMaterial({ color: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: k, roughness: 0.2, envMapIntensity: 0.1, clearcoat: 0.35, clearcoatRoughness: 0.04, specularIntensity: 0.35 });
export function movil(tex, { color = 0xb9794f, brillo = 0.95, metal } = {}) {
  const g = grupo(), mT = metal ?? copper({ color, roughness: 0.36, roughnessMap: rug, envMapIntensity: 1.1 }), mN = new THREE.MeshPhysicalMaterial({ color: 0x020309, roughness: 0.08, clearcoat: 1, envMapIntensity: 0.8 });
  const cuerpo = malla(losa(3.14, 6.54, 0.52, 0.34, 0.075, 7), mT); cuerpo.castShadow = true;
  g.add(cuerpo, malla(placa(3.03, 6.43, 0.47), mN, 0, 0, 0.1715), malla(placa(2.9, 6.3, 0.41), luzPantalla(tex, brillo), 0, 0, 0.1735));
  for (const [x, y, l] of [[1.575, 0.95, 0.86], [-1.575, 1.5, 0.3], [-1.575, 0.98, 0.5], [-1.575, 0.36, 0.5]]) g.add(malla(losa(0.05, l, 0.022, 0.12, 0.012, 3), mT, x, y));
  return g;
}
export function tarjeta(w, h, r, cw, ch, pinta, { brillo = 0.95, canto, mate = false, fondo = 0.075 } = {}) {
  const L = lienzoTextura(cw, ch); pinta(L.g, cw, ch); L.t.needsUpdate = true;
  const c = malla(losa(w + 0.03, h + 0.03, r + 0.015, fondo, 0.024, 4), canto ?? copper({ color: 0xe0a070, roughness: 0.3 })), cara = malla(placa(w, h, r), mate ? new THREE.MeshPhysicalMaterial({ map: L.t, roughness: 0.62, envMapIntensity: 0.55 }) : luzPantalla(L.t, brillo), 0, 0, fondo / 2 + 0.001), g = grupo(c, cara);
  c.castShadow = true; cara.receiveShadow = true; return Object.assign(g, { L, cara, canto: c });
}

/* ---------- Logotipo y firma ---------- */
export function logotipo(env) {
  const [fD, fI] = letterShapes(), grab = engraving(16, 5), ex = env ? { envMap: env } : {};
  const mCara = copper({ bumpMap: grab, bumpScale: 2.2, roughness: 0.3, ...ex }), mLado = copper({ color: 0xa9633c, roughness: 0.22, ...ex }), mTrazo = copper({ color: 0xf0c49a, roughness: 0.14, ...ex });
  const letra = (s) => {
    const g = new THREE.ExtrudeGeometry([s], { depth: 0.46, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.045, bevelOffset: -0.025, bevelSegments: 6, curveSegments: 64 }); g.translate(0, 0, -0.23);
    const P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { if (Math.abs(N.getZ(i)) < 0.98) continue; v.set(P.getX(i) * 0.2, P.getY(i) * 0.3 + P.getX(i) * 0.06, Math.sign(N.getZ(i))).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
    return g;
  };
  const gT = swoosh(240, 18), n = gT.index.count, D = malla(letra(fD), [mCara, mLado]), I = malla(letra(fI), [mCara, mLado]), Z = malla(gT, mTrazo); for (const k of [D, I, Z]) k.castShadow = k.receiveShadow = true;
  const g = grupo(D, I, Z); return Object.assign(g, { D, I, Z, mats: [mCara, mLado, mTrazo], traza: (k) => { Z.visible = k > 0.004; gT.setDrawRange(0, Math.floor((n * lim(k)) / 6) * 6); }, gira: (a) => { for (const q of [mCara, mLado, mTrazo]) q.envMapRotation.set(0, a, 0); } });
}
/** Cierre de marca: logotipo, nombre, botón con la palabra que hay que escribir y dirección. s = segundos desde que empieza. */
export function firma(E, t0, clave_, linea, { tinta = 0xfff5ea, suave = 0xd9dbea, web = 0xf0bd92, cobre, claro = false, verbo = 'Escríbeme', nombre = 104 } = {}) {
  const logo = logotipo(E.envCobre), boton = grupo(), w = 3.6, h = 0.76, L = lienzoTextura(1440, 304), g = L.g;
  g.fillStyle = '#000'; g.fillRect(0, 0, 1440, 304); txt(g, `${verbo} «\u200a${clave_}\u2009»`, 720, 158, F(760, 116), '#fff', 'center'); L.t.colorSpace = THREE.NoColorSpace;
  const mB = copper({ color: 0xba7544, roughness: 0.56, roughnessMap: rug, envMap: E.envCobre, envMapIntensity: 0.55 }); mB.envMapRotation.set(0, 0.5, 0);
  const c = malla(losa(w, h, h / 2, 0.24, 0.07, 8), mB), t = malla(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x050200, alphaMap: L.t, transparent: true, depthWrite: false, toneMapped: false }), 0, 0, 0.124); c.castShadow = true; boton.add(c, t);
  const mundo = grupo(logo, boton); mundo.visible = false; E.scene.add(mundo);
  const ex = cobre ? { cobre } : {}, ts = [E.frase('Ibraguimov *Studio*', { y: -30, tam: nombre, t0: t0 + 0.75, color: tinta, ...ex }), E.frase(linea, { y: -448, tam: 48, fuente: 'Hanken', peso: 520, color: suave, alto: 1.24, t0: t0 + 1.6, paso: 0.04, esp: 0 }), E.frase('ibraguimovstudio.com', { y: -568, tam: 40, fuente: 'Hanken', peso: 620, color: web, t0: t0 + 2, esp: 0 })];
  return (tt) => {
    for (const f of ts) f(tt); const s = tt - t0; mundo.visible = s >= 0; if (s < 0) return false;
    const e = out(tr(s, 0, 1.6)); logo.traza(io3(tr(s, 0.35, 1.35))); logo.position.set(0, 1.72, 0); logo.scale.setScalar(0.7); logo.rotation.set(0.02, mez(-1.5, -0.12, e) + 0.3 * tr(s, 1, 5), 0); logo.gira(mez(-1.4, 0.9, out3(tr(s, 0, 4))));
    E.mira(0, mez(0.7, 0, e), mez(11.5, 15, e) - s * 0.1, 0, mez(1.4, 0, e), 0); E.flota(tt, 0.5); E.lente.foco = E.cam.position.z; E.lente.apertura = 0.04;
    E.punto.position.set(mez(-5, 5, tr(s, 0.4, 3.8)), 3, 5); E.punto.color.set(0xffc48c); E.punto.intensity = claro ? 14 : 40;
    const b = muelle(s - 1.2, 1.05, 5); boton.position.set(0, -0.99 - (1 - b) * 1.2, 0.2); boton.scale.setScalar(Math.max(0.001, mez(0.5, 1, b) * lim((s - 1.2) * 6) * (1 + 0.018 * Math.max(0, Math.sin((s - 2.5) * 4)) * (s > 2.5)))); boton.rotation.set(mez(-0.9, -0.05, b), 0.09 * Math.sin(s * 1.2), 0);
    return true;
  };
}
export { rotulo };

/** Mancha de profundidad para pintar capas en una foto: polígono en coordenadas 0..1 y cercanía de 0 (lejos) a 1 (cerca). */
export const capaProf = (g, k, pts) => { const v = Math.round(k * 255); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); };
export const fondoProf = (g, a, b, y0 = 0, y1 = 1) => { const f = g.createLinearGradient(0, y0, 0, y1), c = (k) => { const v = Math.round(k * 255); return `rgb(${v},${v},${v})`; }; f.addColorStop(0, c(a)); f.addColorStop(1, c(b)); g.fillStyle = f; g.fillRect(0, 0, 1, 1); };
/** Vídeo convertido en fotogramas: devuelve la textura del fotograma n y olvida los lejanos. */
export function clip(nombre, total) {
  const mem = new Map();
  return { total, async trae(n) { n = Math.round(Math.min(total, Math.max(1, n))); if (!mem.has(n)) { mem.set(n, await textura(`${MAT}f-${nombre}/${String(n).padStart(4, '0')}.jpg`)); } for (const [k, t] of mem) if (Math.abs(k - n) > 6) { t.dispose(); mem.delete(k); } return mem.get(n); } };
}
const TEL = new Path2D('M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z');
/** Auricular centrado en el origen. */
export const telefono = (g, s, c) => { g.save(); g.scale(s / 24, s / 24); g.translate(-12, -12); g.fillStyle = c; g.fill(TEL); g.restore(); };

/** Encuadre de una foto de 9×16: centro en 0..1 y acercamiento (1 = foto entera), sin salirse nunca de los bordes. */
export function encuadre(E) {
  return (u, v, z, t, k = 1, rz = 0) => {
    const d = 16 / 0.4987 / z, mx = Math.max(0, 4.5 - d * 0.1403 - 0.1), my = Math.max(0, 8 - d * 0.2493 - 0.1), x = lim((u - 0.5) * 9, -mx, mx), y = lim((0.5 - v) * 16, -my, my), q = Math.min(1, (z - 1) * 7) * k;
    E.mira(x, y, d, x, y, 0, rz); E.lente.foco = d; E.cam.position.x += Math.sin(t * 0.7) * 0.05 * q; E.cam.position.y += Math.sin(t * 0.55 + 1) * 0.05 * q; return d;
  };
}
/** Pared o suelo que solo recoge sombras. */
export const sombra = (op = 0.28, w = 40, h = 40) => { const k = malla(new THREE.PlaneGeometry(w, h), new THREE.ShadowMaterial({ opacity: op, color: 0x1a1408 })); k.receiveShadow = true; return k; };
/** Colores de los textos sobre fondo claro. */
export const TINTA = { color: 0x141c3a, cobre: { color: 0xa9552a, color2: 0x7c3614 } };
