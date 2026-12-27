// «Que te encuentren»: una ciudad de noche vista desde arriba. Todos salen en el mapa menos tu negocio, que está a oscuras; se le da luz paso a paso.
import { THREE, F, txt, malla, grupo, MAT, estudio, listo, textura, foto, motas, fondoProf, tarjeta, firma, encuadre, copper, losa, lim, mez, tr, out, out3, inn, io, io3, muelle, clave, caja } from '../kit.js';

const E = estudio(), { scene, cam, lente, post } = E, X = E.frase, enc = encuadre(E);
const T = { b: 3.9, c: 9.2, d: 12.9, e: 22.1, f: 26, g: 30.2 }, DUR = 36.2, PASOS = [16.2, 18.2, 20.2], OTROS = [6.5, 6.95, 7.4];
const ciudad = foto({ prof: (g) => fondoProf(g, 0.05, 1, 0.1, 1) }); ciudad.u.a.value = await textura(`${MAT}ciudad.jpg`); ciudad.u.hc.value.set(0.5, 0.487); ciudad.u.hr.value = 62; ciudad.u.sup.value = 0.75;
const polvo = motas(70, 9, [5, 9, 5], 0x9db4ff), P = (x, y, z = 0) => new THREE.Vector3((x / 1080 - 0.5) * 9, (0.5 - y / 1920) * 16, z);
scene.add(ciudad, polvo);

/* Chinchetas de mapa en 3D */
function chincheta(mat, centro) {
  const pts = [[0, 0]]; for (let i = 0; i <= 26; i++) { const a = mez(-0.86, Math.PI / 2, i / 26); pts.push([Math.cos(a) * 0.46, 1.16 + Math.sin(a) * 0.46]); } const g = grupo(malla(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(Math.max(0, x), y)), 48), mat), malla(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 40).rotateX(Math.PI / 2), centro, 0, 1.16, 0.43)); g.traverse((o) => { o.castShadow = true; }); return g;
}
const frio = new THREE.MeshPhysicalMaterial({ color: 0x8fa3e0, metalness: 0.25, roughness: 0.4, clearcoat: 1, envMapIntensity: 1.1 }), hueco = new THREE.MeshPhysicalMaterial({ color: 0xf1f4ff, roughness: 0.7, emissive: 0xaebcf5, emissiveIntensity: 0.25 });
const DON = [[250, 1130], [868, 1105], [700, 1375]], otras = DON.map(() => chincheta(frio, hueco)), mia = chincheta(copper({ color: 0xffb27a, roughness: 0.3, envMapIntensity: 2, emissive: 0xa04a1a, emissiveIntensity: 0.55 }), new THREE.MeshPhysicalMaterial({ color: 0xfff3e0, emissive: 0xffc890, emissiveIntensity: 0.9, roughness: 0.3 })); scene.add(...otras, mia);
/* Anillos de luz en el suelo y calles que se encienden */
const aro = (c, k = 1) => malla(new THREE.RingGeometry(0.965, 1, 120), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })), ondas = Array.from({ length: 6 }, () => aro(0xffa860, 1.6)), sombras = DON.map(() => aro(0x86a0ff, 0.9)); scene.add(...ondas, ...sombras);
const CALLES = [[[0, 1590], [150, 1482], [300, 1372], [420, 1282], [540, 1165]], [[1080, 1560], [930, 1442], [780, 1335], [650, 1250], [545, 1165]], [[902, 480], [908, 600], [932, 700], [892, 830], [820, 930], [700, 1030], [620, 1100], [545, 1155]], [[285, 455], [240, 600], [212, 720], [212, 830], [262, 940], [352, 1050], [450, 1130], [540, 1160]]].map((c, ic) => { const cu = new THREE.CatmullRomCurve3(c.map(([x, y]) => P(x, y, 0.02))), g = new THREE.TubeGeometry(cu, 160, 0.028, 8), h = new THREE.TubeGeometry(cu, 160, 0.11, 8), mat = (k, o) => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(0xffa257).multiplyScalar(k), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), _f = [g, h].forEach((q) => { const uv = q.attributes.uv, col = new Float32Array(uv.count * 3); for (let i = 0; i < uv.count; i++) { const k = ic < 2 ? 1 : THREE.MathUtils.smoothstep(uv.getX(i), 0.27, 0.6); col.fill(k, i * 3, i * 3 + 3); } q.setAttribute('color', new THREE.BufferAttribute(col, 3)); }), a = malla(g, mat(2.1, 0.9)), b = malla(h, mat(0.5, 0.35)); scene.add(a, b); return { cu, a, b, n: g.index.count }; });
const gente = Array.from({ length: 28 }, (_, i) => { const k = malla(new THREE.SphereGeometry(0.052, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe2bd).multiplyScalar(2.2), toneMapped: false })); k.userData = { c: i % 4, f: (i * 0.37) % 1, v: 0.12 + (i % 5) * 0.018 }; scene.add(k); return k; });
/* Buscador de cristal */
const BUSCA = 'restaurante cerca de mí', pintaBusca = (t) => (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#FFFFFF'); f.addColorStop(1, '#E9ECF6'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.strokeStyle = '#B05E31'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(108, h / 2 - 6, 36, 0, 7); g.moveTo(134, h / 2 + 20); g.lineTo(162, h / 2 + 48); g.stroke();
  const n = Math.round(lim((t - T.b - 0.75) / 1.5) * BUSCA.length), s = BUSCA.slice(0, n); txt(g, s, 220, h / 2 + 4, F(560, 78), '#141C3A'); g.font = F(560, 78); if (Math.floor(t * 2.4) % 2 === 0 || (n && n < BUSCA.length)) caja(g, 226 + (n ? g.measureText(s).width : 0), h / 2 - 48, 7, 96, 3, '#B05E31');
};
const busca = tarjeta(3.9, 0.66, 0.33, 1240, 210, pintaBusca(0), { brillo: 0.92, fondo: 0.14 }); scene.add(busca);

const textos = [
  X('Alguien busca|*lo que tú vendes.*', { y: 640, tam: 122, t0: -0.5, t1: 3.35 }), X('Ahora mismo.|Cerca de *ti.*', { y: 610, tam: 128, t0: T.b + 0.0, t1: T.b + 2.1 }),
  X('Y salen *otros.*', { y: 640, tam: 142, t0: 6.75, t1: T.c - 0.45 }), X('Tú estás ahí.|Pero *a oscuras.*', { y: 600, tam: 128, t0: T.c + 0.25, t1: T.d - 0.45 }),
  X('Google necesita|saber *tres cosas.*', { y: 600, tam: 124, t0: T.d + 0.1, t1: PASOS[0] - 0.5 }),
  X('*Qué* haces.', { y: 600, tam: 168, t0: PASOS[0], t1: PASOS[1] - 0.4, sale: 0.35 }), X('*Dónde* estás.', { y: 600, tam: 168, t0: PASOS[1], t1: PASOS[2] - 0.4, sale: 0.35 }), X('*Cuándo* abres.', { y: 600, tam: 154, t0: PASOS[2], t1: T.e - 0.45, sale: 0.35 }),
  X('Yo se lo dejo|*bien contado.*', { y: 665, tam: 132, t0: T.e + 0.5, t1: T.f - 0.45 }), X('¿Salir el primero?|Eso no lo promete|*nadie serio.*', { y: 640, tam: 104, t0: T.f + 0.05, t1: T.g - 0.65 }),
];
const cierre = firma(E, T.g, 'MAPA', 'y miro cómo sale|hoy tu negocio');

function mueve(t) {
  for (const f of textos) f(t);
  const vivo = t < T.g; ciudad.visible = polvo.visible = vivo; polvo.anda(t); polvo.material.opacity = 0.3; mia.visible = busca.visible = false; for (const o of [...otras, ...ondas, ...sombras, ...gente]) o.visible = false; for (const c of CALLES) c.a.visible = c.b.visible = false; E.punto.intensity = 0; E.sol.intensity = 2; let velo = 0, brillo = 0.45; post.velo.value.set(0.002, 0.004, 0.014, 0); post.vin.value = 0.62; scene.environmentRotation.set(0, 0, 0);
  if (vivo) {
    const z = clave(t, [[0, 1.42], [3.9, 1.12, out3], [6.2, 1.07, io3], [8.9, 1.12], [10.4, 2.05, io3], [13, 2.16], [16, 2.2], [21.6, 2.42], [23.4, 1.2, io3], [29.5, 1.32]]) + inn(tr(t, T.g - 0.95, T.g)) * 6, u = clave(t, [[0, 0.36], [4, 0.5, io3], [9, 0.5], [10.4, 0.5, io3], [13, 0.5], [21, 0.52], [23, 0.5]]), v = clave(t, [[0, 0.66], [4, 0.5, io3], [9, 0.48], [10.4, 0.43, io3], [21.6, 0.435], [23.4, 0.49, io3], [29.2, 0.5], [T.g, 0.535, io3]]);
    const d = enc(u, v, z, t, 1, clave(t, [[0, -0.07], [4, 0, io3], [12.9, 0], [21.6, 0.05, io3], [23.6, 0, io3]])); ciudad.u.par.value.set(clave(t, [[0, 0.03], [9, -0.025], [21.6, 0.03], [30, -0.02]]), clave(t, [[0, -0.02], [9, 0.014], [21.6, -0.012], [30, 0.012]]));
    const paso = PASOS.reduce((q, p) => q + out3(tr(t, p + 0.12, p + 0.75)), 0) / 3, pin = tr(t, T.e + 0.55, T.e + 0.9), fin = inn(tr(t, T.g - 0.6, T.g)); ciudad.u.luz.value = mez(1.9, 2.15, tr(t, T.e, T.e + 2)); ciudad.u.apaga.value = 1 - paso; ciudad.u.ar.value = 34; const hk = mez(0, 0.5, paso) + 1.3 * out3(pin) + fin * 30; ciudad.u.hk.value = hk; if (hk < 0) ciudad.u.halo.value.setRGB(1, 0.98, 0.94); else ciudad.u.halo.value.setRGB(1.1, 0.85, 0.6); ciudad.u.hr.value = 95 - 60 * out3(pin) - fin * 26;
    // Los otros negocios caen en el mapa
    otras.forEach((o, i) => { const s = t - OTROS[i], e = muelle(s, 1.5, 5.5), sa = tr(t, T.c - 0.1, T.c + 0.8) * (1 - tr(t, T.e + 0.2, T.e + 1)); o.visible = s > 0; const q = P(...DON[i], 0.25 + (1 - lim(e, 0, 1)) * 4); q.y += (1 - e) * 2.2; o.position.copy(q); o.scale.setScalar(0.88 * lim(s * 7) * (1 - sa * 0.35)); o.rotation.set(0.12, Math.sin(t * 0.9 + i) * 0.3, 0); const r = sombras[i], l = tr(s, 0.12, 0.9); r.visible = l > 0 && l < 1; r.position.copy(P(...DON[i], 0.05)); r.scale.set(0.2 + l * 1.2, (0.2 + l * 1.2) * 0.55, 1); r.material.opacity = 0.8 * (1 - l); });
    // Cada dato enciende la tienda y manda una onda por las calles
    const golpes = [...PASOS.map((p) => [p + 0.12, 2.4]), [T.e + 0.86, 5], [T.e + 1.2, 6.4], [T.e + 1.55, 7.6]]; ondas.forEach((o, i) => { const [a, r] = golpes[i], l = tr(t, a, a + 1.7); o.visible = l > 0 && l < 1; o.position.copy(P(540, 1120, 0.04)); const k = 0.2 + out3(l) * r; o.scale.set(k, k * 0.6, 1); o.material.opacity = 0.85 * (1 - l) ** 1.5; });
    mia.visible = t > T.e + 0.45; if (mia.visible) { const s = t - T.e - 0.45, c = inn(tr(s, 0, 0.42)), re = s > 0.42 ? 1 - Math.exp(-(s - 0.42) * 6) * Math.cos((s - 0.42) * 15) : 1, q = P(563, 880, 0.3); q.y += (1 - c) * 7; q.z += (1 - c) * 5; mia.position.copy(q); mia.scale.set(1.2, 1.2 * mez(0.8, 1, re), 1.2); mia.rotation.set(0.1, (1 - c) * 6 + Math.sin(t * 0.8) * 0.35, 0); E.punto.position.set(q.x + 1.6, q.y + 2, 3.4); E.punto.intensity = 26 * c; }
    CALLES.forEach((c, i) => { const k = io3(tr(t, T.e + 0.95 + i * 0.12, T.e + 2.5 + i * 0.12)); c.a.visible = c.b.visible = k > 0.002; const n = Math.floor((c.n * k) / 6) * 6; for (const m of [c.a, c.b]) m.geometry.setDrawRange(m === c.a ? c.n - n : c.n - n, n); c.a.material.opacity = 0.75 + 0.15 * Math.sin(t * 2 + i); });
    gente.forEach((o) => { const { c, f, v: vel } = o.userData, k = (f + (t - T.e) * vel) % 1, on = tr(t, T.e + 2, T.e + 2.8); o.visible = on > 0; if (on > 0) CALLES[c].cu.getPointAt(k, o.position); o.position.z = 0.08; o.scale.setScalar(on * lim(Math.min(1, (c < 2 ? k : k - 0.3) * 8, (1 - k) * 12))); });
    // Buscador pegado a la cámara
    const e = muelle(t - T.b - 0.25, 1, 4.6), sa = inn(tr(t, 8.6, 9.2)); busca.visible = t > T.b + 0.25 && sa < 1; if (busca.visible) { busca.position.set(cam.position.x, cam.position.y + mez(-3.2, mez(0.35, 1.2, io3(tr(t, 6, 6.6))), e) + sa * 2.6, cam.position.z - 14.6); busca.scale.setScalar(0.93); busca.rotation.set(mez(1.2, 0.03, lim(e)) - sa, Math.sin(t * 0.8) * 0.07, 0); lente.foco = mez(d, 14.6, tr(t, T.b + 0.2, T.b + 0.8) * (1 - 0.45 * io3(tr(t, 6.2, 6.9)))); lente.apertura = mez(0.1, 0.018, io3(tr(t, 6, 6.8))); } else lente.apertura = 0.05;
    E.sol.target.position.set(cam.position.x, cam.position.y, 0); if (fin > 0) { post.velo.value.set(1, 0.74, 0.42, inn(tr(t, T.g - 0.3, T.g))); velo = post.velo.value.w; } brillo = 0.4;
  }
  if (cierre(t)) { const s = t - T.g; E.sol.target.position.set(0, 0, 0); E.tonos(0x14214f, 0x020308, 0x0b0503); post.velo.value.set(1, 0.74, 0.42, 1 - out3(tr(s, 0, 0.8))); velo = post.velo.value.w; brillo = 0.34; E.uF.centro.value.set(0.5, 0.72); post.vin.value = 0.5; }
  post.velo.value.w = velo; post.brillo.value = brillo;
}
const pinta = (t) => { if (t > T.b && t < 9.3) { pintaBusca(t)(busca.L.g, 1240, 210); busca.L.t.needsUpdate = true; } };
const r = (t, a, b) => t >= a && t < b;
listo(E, { dur: DUR, mueve, pinta, portada: 29, muestras: (t) => (r(t, T.b, 7.6) || r(t, T.e + 0.3, T.e + 1.2) || r(t, T.g - 0.9, T.g + 0.7) ? 1.3 : r(t, 9.2, 10.6) || r(t, 22, 23.6) ? 1 : 0.6), extra: { T, PASOS, OTROS } });
void out; void io; void losa;
