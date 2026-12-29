// Lo que comparten los anuncios de pago: tipografías de cada marca, portátil, botón y cierre.
// En un anuncio vertical, Instagram tapa el 14 % de arriba y el 35 % de abajo: lo que hay que leer va entre 690 y -290.
import { THREE, copper, F, txt, malla, grupo, losa, placa, lienzoTextura, luzPantalla, lim, mez, tr, out, out3, io3, muelle } from './kit.js';

await Promise.all([['Inter', 'inter-500', '500'], ['Inter', 'inter-600', '600'], ['Inter', 'inter-800', '800'], ['Serifa', 'serifa', '400'], ['SerifaC', 'serifa-cursiva', '400']].map(async ([n, f, weight]) => document.fonts.add(await new FontFace(n, `url(${new URL(`./fuentes/${f}.woff2`, import.meta.url)})`, { weight }).load())));

/** Plano transparente que se dibuja en cada fotograma: cifras, avisos… */
export function dibujo(w, h, cw, ch, { profundidad = true } = {}) {
  const L = lienzoTextura(cw, ch), m = malla(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: L.t, transparent: true, depthWrite: false, depthTest: profundidad, toneMapped: false }));
  return Object.assign(m, { g: L.g, pinta(f) { L.g.clearRect(0, 0, cw, ch); f(L.g, cw, ch); L.t.needsUpdate = true; } });
}
/** Botón con volumen: color de la marca y texto encima. */
export function boton(cad, { w = 3.7, h = 0.8, color = 0xff5a2a, tinta = '#fff', fuente = F(800, 108, 'Inter'), brillo = 0.35, material } = {}) {
  const L = lienzoTextura(Math.round(w * 400), Math.round(h * 400)), g = L.g, c = malla(losa(w, h, h / 2, 0.26, 0.075, 8), material ?? new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: brillo, roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 0.5 }));
  txt(g, cad, L.c.width / 2, L.c.height / 2 + 6, fuente, tinta, 'center'); c.castShadow = true;
  return grupo(c, malla(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: L.t, transparent: true, depthWrite: false, toneMapped: false }), 0, 0, 0.134));
}
/** Trazo con volumen que se dibuja de principio a fin: arcos, anillos y contadores. */
export function arco(r, a0, a1, grosor, mat, pasos = 220) {
  const curva = new THREE.Curve(); curva.getPoint = (k, v = new THREE.Vector3()) => { const a = mez(a0, a1, k); return v.set(Math.cos(a) * r, Math.sin(a) * r, 0); };
  const g = new THREE.TubeGeometry(curva, pasos, grosor, 14, false), n = g.index.count, m = malla(g, mat), cabo = () => malla(new THREE.SphereGeometry(grosor, 20, 14), mat), A = cabo(), B = cabo();
  m.castShadow = true; curva.getPoint(0, A.position);
  return Object.assign(grupo(m, A, B), { hasta(k) { k = lim(k); m.visible = A.visible = B.visible = k > 0.003; g.setDrawRange(0, Math.floor((n * k) / 84) * 84); curva.getPoint(k, B.position); } });
}
/** Portátil. abre = 1 abierto, 0 cerrado. */
export function portatil(tex, { color = 0xa9b0be, logo } = {}) {
  const W = 5.2, H = 3.4, met = new THREE.MeshPhysicalMaterial({ color, metalness: 0.45, roughness: 0.42, clearcoat: 0.3 }), neg = new THREE.MeshPhysicalMaterial({ color: 0x050609, roughness: 0.25, clearcoat: 0.8 });
  const base = malla(losa(W, H, 0.2, 0.15, 0.045, 5), met); base.rotation.x = -Math.PI / 2; base.position.y = 0.075; base.castShadow = base.receiveShadow = true;
  const K = lienzoTextura(1300, 850), g = K.g; g.fillStyle = '#17181d'; g.fillRect(0, 0, 1300, 850); // teclado y panel táctil
  const tecla = (x, y, w, h) => { g.fillStyle = '#050609'; g.beginPath(); g.roundRect(x, y, w, h, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 6, y + 2, w - 12, 2); };
  for (let f = 0; f < 5; f++) { const n = [14, 14, 13, 12, 9][f], a = 1160 / (n + (f === 4 ? 3.4 : 0)); let x = 70; for (let i = 0; i < n; i++) { const w = f === 4 && i === 4 ? a * 4.4 : a; tecla(x, 70 + f * 78, w - 9, 68); x += w; } }
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3; g.beginPath(); g.roundRect(430, 500, 440, 290, 18); g.stroke();
  const tec = malla(new THREE.PlaneGeometry(W - 0.12, H - 0.14), new THREE.MeshPhysicalMaterial({ map: K.t, roughness: 0.5, metalness: 0.4 })); tec.rotation.x = -Math.PI / 2; tec.position.y = 0.152; tec.receiveShadow = true;
  const tapa = grupo(), cuerpo = malla(losa(W, H, 0.2, 0.09, 0.03, 5), met, 0, H / 2, 0), marco = malla(placa(W - 0.06, H - 0.06, 0.18), neg, 0, H / 2, 0.047), pant = malla(placa(W - 0.26, H - 0.3, 0.1), luzPantalla(tex, 1), 0, H / 2 + 0.03, 0.05);
  pant.material.clearcoat = pant.material.specularIntensity = marco.material.clearcoat = 0; cuerpo.castShadow = true; tapa.add(cuerpo, marco, pant);
  if (logo) { const l = dibujo(0.8, 0.8, 400, 400); l.pinta(logo); l.position.set(0, H / 2, -0.047); l.rotation.y = Math.PI; tapa.add(l); } // en la tapa, por fuera
  tapa.position.set(0, 0.2, -H / 2 + 0.02);
  return Object.assign(grupo(base, tec, tapa), { pant, met, abre(k) { tapa.rotation.x = mez(Math.PI / 2, -0.3, k); } });
}
/** Taza: sirve para que se vea moverse la sombra. */
export function taza(mat) {
  const p = [[0, 0], [0.4, 0], [0.45, 0.05], [0.46, 0.9], [0.44, 0.93], [0.41, 0.9], [0.4, 0.12], [0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)), c = malla(new THREE.LatheGeometry(p, 60), mat), a = malla(new THREE.TorusGeometry(0.27, 0.06, 16, 40, 3.5), mat, 0.42, 0.48, 0); a.rotation.z = -1.75;
  const cafe = malla(new THREE.CircleGeometry(0.4, 40), new THREE.MeshPhysicalMaterial({ color: 0x1a0c06, roughness: 0.15, clearcoat: 1 }), 0, 0.78, 0); cafe.rotation.x = -Math.PI / 2; for (const k of [c, a]) k.castShadow = k.receiveShadow = true; return grupo(c, a, cafe);
}
/** Cierre: marca, botón, qué incluye y dirección, todo en la zona que Instagram no tapa. mueve(s, marca) da vida a la marca. */
export function cierre(E, t0, { marca, textos, but, luz = 0xffc48c, fuerza = 30, y = 1.95, yb = -0.1, mueve = () => {} }) {
  const mundo = grupo(marca, but); mundo.visible = false; E.scene.add(mundo); const ts = textos.map(([cad, o]) => E.frase(cad, { ...o, t0: t0 + o.t0 }));
  return (t) => {
    for (const f of ts) f(t); const s = t - t0; mundo.visible = s >= 0; if (s < 0) return false; const e = out(tr(s, 0, 1.5));
    E.mira(0, mez(0.6, 0, e), mez(11.5, 15, e) - s * 0.09, 0, mez(1.3, 0, e), 0); E.flota(t, 0.45); E.lente.foco = E.cam.position.z; E.lente.apertura = 0.04;
    marca.position.set(0, y, 0); mueve(s, marca, e);
    E.punto.position.set(mez(-5, 5, tr(s, 0.3, 4.5)), 3.4, 5); E.punto.color.set(luz); E.punto.intensity = fuerza;
    const b = muelle(s - 0.75, 1.05, 5); but.position.set(0, yb - (1 - b) * 1.3, 0.2); but.scale.setScalar(Math.max(0.001, mez(0.5, 1, b) * lim((s - 0.75) * 6) * (1 + 0.022 * Math.max(0, Math.sin((s - 2) * 4.2)) * (s > 2)))); but.rotation.set(mez(-0.9, -0.04, b), 0.08 * Math.sin(s * 1.2), 0);
    return true;
  };
}

/* ---------- Pantallas reales ---------- */
export const REAL = '/propuestas/publicidad/material/';
/** Imagen del material (o de una dirección que empieza por /). */
export async function imagen(n) { const i = new Image(); i.src = n.startsWith('/') ? n : `${REAL}${n}.jpg`; await i.decode(); return i; }
/** Logotipo original de una marca, en vector: material.mjs lo deja en iconos/. Solo se adapta como lo hace cada marca sobre fondo oscuro. */
const OFICIAL = { youtube: ['logos_youtube-icon'], facebook: ['logos_facebook'], google: ['logos_google-icon'], ads: ['logos_google-ads'], whatsapp: ['logos_whatsapp-icon'], instagram: ['skill-icons_instagram'], correo: ['lucide_mail', (s) => s.replaceAll('currentColor', '#fff')],
  twitch: ['logos_twitch', (s) => s.replace('<path fill="#5a3e85"', '<path fill="#fff" d="M40.717 23.263H232.73v128.029l-40.739 40.741H128L93.113 226.92v-34.886H40.717z"/><path fill="#9146ff"')], kick: ['simple-icons_kick', (s) => s.replaceAll('currentColor', '#53fc18')],
  tiktok: ['logos_tiktok-icon', (s) => s.replaceAll('<path d=', '<path fill="#fff" d=')], chatgpt: ['logos_openai-icon', (s) => s.replaceAll('<path d=', '<path fill="#fff" d=')], claude: ['logos_claude-icon'], gemini: ['logos_google-gemini-icon'], perplexity: ['logos_perplexity-icon'], mapas: ['logos_google-maps'], gptnegro: ['logos_openai-icon'], directos: ['dni-directos'], growth: ['dni-growth'], gym: ['dni-gym'] };
export async function logo(n) {
  const [f, cambia = (s) => s] = OFICIAL[n], s = cambia(await (await fetch(`${REAL}iconos/${f}.svg`)).text()), [, , w, h] = s.match(/viewBox="([^"]+)"/)[1].split(/[ ,]+/).map(Number), k = 1024 / Math.max(w, h), i = new Image();
  i.src = URL.createObjectURL(new Blob([s.replace(/ width="[^"]*"/, ` width="${w * k}"`).replace(/ height="[^"]*"/, ` height="${h * k}"`)], { type: 'image/svg+xml' })); await i.decode(); return i;
}
/** Dibuja un logotipo entero y sin deformar, centrado en un hueco. */
export const pon = (g, i, cx, cy, w, h = w) => { const k = Math.min(w / i.width, h / i.height); g.imageSmoothingQuality = 'high'; g.drawImage(i, cx - (i.width * k) / 2, cy - (i.height * k) / 2, i.width * k, i.height * k); };
/** Logotipo original de una aplicación propia sobre una pieza con grosor. */
export function emblema(i, lado, { color = 0x2a2d36, fondo = 0.32, radio = 13 / 48, brillo = 1.12 } = {}) {
  const L = lienzoTextura(1024, 1024); L.g.drawImage(i, 0, 0, 1024, 1024); L.t.needsUpdate = true; const c = malla(losa(lado + 0.02, lado + 0.02, lado * radio, fondo, 0.05, 8), canto(color)), cara = malla(placa(lado, lado, lado * radio), luzPantalla(L.t, brillo), 0, 0, fondo / 2 + 0.002); c.castShadow = true; return grupo(c, cara);
}
/** Logotipo ajeno sobre una pieza clara, como el icono de una aplicación. */
export function chapa(i, lado, { fondo = '#ffffff', aire = 0.62, color = 0xd8dbe2, grosor = 0.3, brillo = 0.92 } = {}) {
  const L = lienzoTextura(1024, 1024), g = L.g; g.fillStyle = fondo; g.fillRect(0, 0, 1024, 1024); pon(g, i, 512, 512, 1024 * aire); L.t.needsUpdate = true;
  const c = malla(losa(lado + 0.02, lado + 0.02, lado * 0.24, grosor, 0.05, 8), canto(color)), cara = malla(placa(lado, lado, lado * 0.24), luzPantalla(L.t, brillo), 0, 0, grosor / 2 + 0.002); c.castShadow = true; return grupo(c, cara);
}
/** Grabación real del panel, a 30 fotogramas por segundo: trae(s) deja en .img el fotograma del segundo s. */
export function cinta(nombre, total) {
  const mem = new Map(), c = { img: null, async trae(s) { const n = Math.round(Math.min(total, Math.max(1, 1 + s * 30))); if (!mem.has(n)) mem.set(n, await imagen(`f-${nombre}/${String(n).padStart(4, '0')}`)); for (const k of mem.keys()) if (Math.abs(k - n) > 8) mem.delete(k); c.img = mem.get(n); } };
  return c;
}
/** Dibuja un trozo [x, y, ancho, alto] de una imagen llenando el lienzo. */
export const trozo = (g, i, [x, y, w, h], X = 0, Y = 0, W = g.canvas.width, H = g.canvas.height) => { g.imageSmoothingQuality = 'high'; g.filter = 'brightness(1.28) saturate(1.08)'; g.drawImage(i, x, y, w, h, X, Y, W, H); g.filter = 'none'; };
/** Canto oscuro y brillante para las tarjetas de panel. */
export const canto = (color = 0x2b2e38) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.75, roughness: 0.34, clearcoat: 0.6 });

/** Cifra o palabra con volumen: el mismo dibujo apilado hacia atrás, más oscuro. pinta(g, w, h) dibuja en blanco. */
export function relieve(w, h, cw, ch, { color = 0xffffff, lado = 0x3b5a12, fondo = 0.26, capas = 14 } = {}) {
  const L = lienzoTextura(cw, ch), geo = new THREE.PlaneGeometry(w, h), mat = (c) => new THREE.MeshBasicMaterial({ map: L.t, color: c, transparent: true, alphaTest: 0.35, toneMapped: false }), g = grupo(), a = new THREE.Color(lado), b = new THREE.Color(lado).multiplyScalar(0.35);
  for (let i = 0; i < capas; i++) { const m = malla(geo, mat(b.clone().lerp(a, i / capas)), 0, 0, (i / capas - 1) * fondo); m.renderOrder = 1 + i * 0.01; g.add(m); }
  const cara = malla(geo, new THREE.MeshBasicMaterial({ map: L.t, color, transparent: true, depthWrite: false, toneMapped: false }), 0, 0, 0.002); cara.renderOrder = 2; g.add(cara);
  return Object.assign(g, { cara, pinta(f) { L.g.clearRect(0, 0, cw, ch); f(L.g, cw, ch); L.t.needsUpdate = true; } });
}
/** Dedo que se acerca y pulsa: aro blanco que se abre al tocar. k = segundos desde el toque. */
export function toque() { const m = malla(new THREE.RingGeometry(0.2, 0.25, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false, depthTest: false })); m.renderOrder = 9;
  return Object.assign(m, { va(k, [x, y, z]) { const q = tr(k, -0.6, 0); m.visible = q > 0 && k < 0.4; m.position.set(mez(x + 1.9, x, out3(q)), mez(y - 2.1, y, out3(q)), z); m.scale.setScalar(k > 0 ? 1 + k * 7 : mez(1.7, 1, q)); m.material.opacity = k > 0 ? lim(1 - k * 2.6) : 0.9 * q; return Math.exp(-(((k + 0.01) / 0.085) ** 2)); } }); }

/* ---------- Movimiento ---------- */
/** Coreografía de una pieza: entra girando desde un lado, flota y sale por el otro. Devuelve si se ve. */
export function vuela(o, t, t0, t1, { p = [0, 0, 0], r = [0, 0, 0], lado = 1, desde = [7, -1.5, 2.5], hasta = [-7.5, 0.6, 3.5], giro = 1.25, dura = 0.85, fuera = 0.42, esc = 1, deriva = 0.16, f = 0 } = {}) {
  o.visible = t > t0 && t < t1; if (!o.visible) return false;
  const e = out(tr(t, t0, t0 + dura)), s = tr(t, t1 - fuera, t1) ** 2.4, k = tr(t, t0, t1) - 0.5;
  o.position.set(p[0] + (1 - e) * desde[0] * lado + s * hasta[0] * lado, p[1] + (1 - e) * desde[1] + s * hasta[1] + Math.sin(t * 1.3 + f) * 0.04, p[2] + (1 - e) * desde[2] + s * hasta[2]);
  o.rotation.set(r[0] + (1 - e) * 0.35 + Math.sin(t * 0.9 + f) * 0.02, r[1] - (1 - e) * giro * lado - k * deriva * lado + s * giro * lado, r[2] + (1 - e) * 0.14 * lado); o.scale.setScalar(esc * mez(0.7, 1, e)); return true;
}
/** Haz de luz por un recorrido, con pulsos que avanzan. a y b: tramo que se ve. */
export function haz(puntos, grosor, color, { pulsos = 3 } = {}) {
  const u = { s: { value: 0 }, a: { value: 0 }, b: { value: 1 }, k: { value: 1 }, c: { value: new THREE.Color(color) }, n: { value: pulsos } };
  const m = malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p))), 120, grosor, 12, false), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float s,a,b,k,n;uniform vec3 c;varying vec2 v;void main(){float q=smoothstep(a-.01,a+.02,v.x)*(1.-smoothstep(b-.02,b+.01,v.x));float p=pow(.5+.5*cos((v.x*n-s)*6.2832),9.);gl_FragColor=vec4(c*(.35+1.9*p)+vec3(1.)*p*.35,q*k);}' }));
  return Object.assign(m, { u });
}
export { copper, out3, io3 };
