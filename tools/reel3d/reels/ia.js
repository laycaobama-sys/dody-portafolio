// «Las mismas preguntas»: noche azul y metal líquido. Las preguntas repetidas se funden en un asistente que contesta con los datos del negocio.
import { THREE, F, txt, grupo, MAT, estudio, listo, textura, foto, fondoProf, capaProf, motas, tarjeta, firma, lienzoTextura, caja, lim, mez, tr, out, out3, inn, io, io3, muelle, clave, copper, encuadre } from '../kit.js';

const E = estudio(), { scene, cam, lente, post, mira, flota } = E, X = E.frase, enc = encuadre(E);
const T = { b: 4.1, c: 8.4, d: 12.8, e: 19.2, f: 24.6, g: 29.6 }, DUR = 35.6, PW = 870, PH = 1890, ui = lienzoTextura(PW, PH);
E.uF.centro.value.set(0.5, 0.5); E.uF.radio.value = 1.5;

/* Burbujas con las preguntas de siempre */
const Q = ['¿Abrís hoy?', '¿Cuánto cuesta?', '¿Tenéis hueco hoy?', '¿Dónde estáis?', '¿Hacéis envíos?', '¿Abrís hoy?', '¿A qué hora cerráis?', '¿Cuánto cuesta?', '¿Aceptáis tarjeta?', '¿Abrís hoy?', '¿Tenéis hueco hoy?', '¿Cuánto cuesta?'];
const med = document.createElement('canvas').getContext('2d'); med.font = F(640, 92);
const TONO = [['#2C46B8', '#1B2F86', '#fff'], ['#F6E7D2', '#E9D3B4', '#141C3A'], ['#C97644', '#A9552A', '#FFF5EA']];
const burb = Q.map((s, i) => { const cw = Math.ceil(med.measureText(s).width + 150), ch = 210, [a, b, c] = TONO[[0, 1, 0, 2, 0, 1, 2, 0, 1, 2, 0, 1][i]]; return tarjeta(cw / 268, ch / 268, 0.36, cw, ch, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.fillRect(0, 0, w, h); txt(g, s, w / 2, h / 2 + 4, F(640, 92), c, 'center', -1); }, { brillo: 0.95 }); });
const SITIO = [[-0.62, 1.15, 0.6, 0.05], [0.72, 0.3, 0.1, -0.06], [-0.35, -0.55, 0.9, 0.03], [0.85, -1.4, 0.3, 0.07], [-0.7, -2.2, 0.7, -0.05], [0.55, 1.25, -1.4, -0.08], [-0.55, 0.42, 1.7, -0.04], [0.45, -0.5, 1.9, 0.05], [-0.5, -1.4, 2.1, 0.04], [0.6, 0.95, 2.2, -0.05], [0.3, -2.3, 2.3, 0.05], [-0.3, 0.05, 2.9, 0.03]];
const TQ = Q.map((_, i) => (i < 5 ? -1.7 + i * 0.36 : T.b - 0.2 + (i - 5) * 0.32)); scene.add(...burb);

/* Metal líquido: una esfera que ondula, con las normales calculadas a mano para que el reflejo sea exacto */
const uT = { value: 0 }, uA = { value: 1 }, ONDAS = [[1.7, 0.6, 1.1, 0.075, 1.1], [-0.9, 2.1, 0.7, 0.06, -1.4], [0.8, -1.2, 2.4, 0.05, 1.7], [3.1, 1.9, -1.6, 0.026, -2.3], [-2.7, 3.3, 2.1, 0.018, 2.9]];
const liquido = (mat) => { mat.onBeforeCompile = (s) => { s.uniforms.uT = uT; s.uniforms.uA = uA; const l = ONDAS.map(([x, y, z, a, w], i) => { const f = (v) => v.toFixed(3); return `{vec3 k=vec3(${f(x)},${f(y)},${f(z)})*1.5;float q=dot(k,p)+uT*${f(w)}+${f(i * 1.9)};d+=${f(a)}*sin(q);g+=${f(a)}*cos(q)*k;}`; }).join(''); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uT,uA;float onda(vec3 p,out vec3 g){float d=0.;g=vec3(0.);${l}g*=uA;return d*uA;}`).replace('#include <beginnormal_vertex>', 'vec3 gO;vec3 pO=normalize(position);float dO=onda(pO,gO);vec3 objectNormal=normalize(pO-(gO-pO*dot(gO,pO))/(1.+dO));').replace('#include <begin_vertex>', 'vec3 transformed=pO*(1.+dO);'); }; return mat; };
const metal = liquido(new THREE.MeshPhysicalMaterial({ color: 0xe39a66, metalness: 1, roughness: 0.13, envMap: E.envCobre, envMapIntensity: 1.5, clearcoat: 0.6, clearcoatRoughness: 0.05 })), orbe = grupo(new THREE.Mesh(new THREE.SphereGeometry(1, 200, 140), metal)); orbe.children[0].castShadow = true;
const gota = copper({ color: 0xe39a66, roughness: 0.14, envMap: E.envCobre }), gotas = [0, 1, 2, 3, 4, 5].map((i) => new THREE.Mesh(new THREE.SphereGeometry([0.13, 0.07, 0.1, 0.05, 0.085, 0.06][i], 32, 24), gota)); scene.add(orbe, ...gotas);
const polvo = motas(110, 9, [6, 9, 5], 0xffc48a); scene.add(polvo);

/* Conversación de ejemplo */
const degr = (g, w, h, a, b) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.fillRect(0, 0, w, h); };
const preg = tarjeta(3.55, 0.86, 0.36, 1000, 242, (g, w, h) => { degr(g, w, h, '#2C46B8', '#1B2F86'); txt(g, '¿Tenéis menú sin gluten?', w / 2, h / 2 + 3, F(620, 74), '#fff', 'center'); }, { brillo: 0.95 });
const R1 = ['Sí, cada mediodía.', 'Hoy hay crema de calabaza', 'y pollo asado.', '¿Te guardo una mesa?'], TP = T.d + 0.55, TR = T.d + 1.75;
const resp = tarjeta(3.95, 1.92, 0.34, 1120, 544, () => {}, { brillo: 0.96 });
const escribe = (g, L, k, x, y, dy, f, c) => { let n = Math.floor(L.join('').length * k); L.forEach((s, i) => { const q = s.slice(0, Math.max(0, n)); n -= s.length; txt(g, q, x, y + i * dy, f, c); }); };
const pintaResp = (t) => { const { g } = resp.L; degr(g, 1120, 544, '#FBF1E2', '#F0DFC6'); const k = tr(t, TR + 0.45, TR + 2.5); if (k <= 0) for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(169,85,42,${0.45 + 0.5 * Math.sin(t * 9 - i * 0.9)})`; g.beginPath(); g.arc(120 + i * 74, 272, 23, 0, 7); g.fill(); } escribe(g, R1, k, 80, 98, 116, F(600, 76), '#141C3A'); resp.L.t.needsUpdate = true; };
const nose = tarjeta(3.75, 1.2, 0.34, 1060, 340, (g, w, h) => { degr(g, w, h, '#FBF1E2', '#F0DFC6'); txt(g, 'Eso no lo sé seguro.', 78, 118, F(640, 76), '#141C3A'); txt(g, 'Aviso al equipo y te dicen.', 78, 224, F(540, 66), '#5A5566'); }, { brillo: 0.96 });
const aviso = tarjeta(4.0, 1.75, 0.34, 1140, 499, (g, w, h) => { degr(g, w, h, '#24357F', '#141F55'); g.fillStyle = '#E08A52'; g.beginPath(); g.arc(112, 118, 48, 0, 7); g.fill(); txt(g, '!', 112, 122, F(750, 68), '#2A0F04', 'center'); txt(g, 'Te necesita', 190, 92, F(680, 66), '#fff'); txt(g, 'ahora mismo', 190, 156, F(500, 46), '#B9C4F0'); txt(g, 'Piden un catering para 40 personas.', 64, 262, F(560, 56), '#fff'); caja(g, 64, 346, 520, 108, 54, '#E08A52'); txt(g, 'Contestar yo', 324, 402, F(680, 54), '#2A0F04', 'center'); caja(g, 610, 346, 466, 108, 54, 'rgba(255,255,255,.14)'); txt(g, 'Más tarde', 843, 402, F(600, 54), '#fff', 'center'); }, { brillo: 0.98 }); scene.add(preg, resp, nose, aviso);
/* La mesilla, de madrugada */
const mes = foto({ pantalla: ui.t, esquinas: [[0.3593, 0.566], [0.5405, 0.5412], [0.7182, 0.6924], [0.5126, 0.725]], aspecto: 0.46, redondo: 0.055, prof: (g) => { fondoProf(g, 0.15, 0.9, 0.4, 1); capaProf(g, 0.8, [[0.33, 0.55], [0.56, 0.52], [0.75, 0.69], [0.5, 0.75]]); } }); mes.u.a.value = await textura(`${MAT}mesilla.jpg`); scene.add(mes);

const textos = [
  X('La misma pregunta.|*Otra vez.*', { y: 650, tam: 106, t0: -0.5, t1: T.b - 0.4 }), X('¿Y quién contesta?|*Tú. Siempre tú.*', { y: 650, tam: 112, t0: T.b + 0.05, t1: T.c - 0.5 }),
  X('¿Y si contestara|otro *por ti?*', { y: 650, tam: 122, t0: T.c + 0.45, t1: T.d - 0.45 }), X('Contesta con los datos|*de tu negocio.*', { y: 670, tam: 92, t0: T.d + 0.05, t1: T.e - 0.5 }), X('Conversación de ejemplo', { y: 500, tam: 28, fuente: 'Hanken', peso: 520, color: 0xaeb7dd, esp: 0, t0: TP, t1: T.e - 0.5 }),
  X('De madrugada,|*también.*', { y: 640, tam: 132, t0: T.e + 0.35, t1: T.f - 0.5 }), X('Y si no lo sabe,|*te avisa a ti.*', { y: 660, tam: 122, t0: T.f + 0.1, t1: T.g - 0.5 }),
];
const cierre = firma(E, T.g, 'IA', 'y te digo en qué|te ahorraría tiempo', {});
const TN = T.f + 0.7, TA = T.f + 2.1;

function mueve(t) {
  for (const f of textos) f(t); for (const o of [...burb, ...gotas, orbe, preg, resp, nose, aviso, mes]) o.visible = false; polvo.visible = t < T.g; polvo.anda(t); polvo.material.opacity = 0.4; uT.value = t * 1.25; uA.value = 1;
  E.tonos(0x0c1642, 0x020309, 0x0a0503); post.vin.value = 0.45; post.brillo.value = 0.3; post.velo.value.set(0.002, 0.003, 0.01, 0); lente.apertura = 0.09; E.sol.intensity = 2.6; E.punto.intensity = 0; E.sol.target.position.set(0, 0, 0); let d = 16.6, foco = 0.6;
  const nace = tr(t, T.c + 0.05, T.c + 1.2);
  if (t < T.c + 1) burb.forEach((o, i) => { // caen, se amontonan y acaban girando hacia el centro
    const s = t - TQ[i]; if (s <= 0) return; const [x, y, z, r] = SITIO[i], e = muelle(s, 1.05, 4.6), v = inn(tr(t, T.c - 0.75 + i * 0.05, T.c + 0.3 + i * 0.045)); o.visible = v < 0.985; const a = v * (4.4 + i * 0.12), px = x + Math.sin(t * 0.8 + i * 1.7) * 0.06, py = y + Math.sin(t * 0.95 + i * 2.3) * 0.07 + (1 - lim(e, 0, 1.1)) * -4.5, cy = -0.6, X_ = px * (1 - v), Y_ = (py - cy) * (1 - v); o.position.set(X_ * Math.cos(a) - Y_ * Math.sin(a), cy + X_ * Math.sin(a) + Y_ * Math.cos(a), (z + (1 - lim(e)) * 5) * (1 - v)); o.rotation.set((1 - lim(e)) * -0.9 + v * 1.2, Math.sin(t * 0.7 + i) * 0.12 + v * 2.2, r + v * 2.6); o.scale.setScalar(mez(0.92, 0.08, v) * lim(e * 1.6 + 0.2)); });
  if (t < T.c) { foco = clave(t, [[0, 0.6], [T.b, 0.8], [T.b + 2, 2]]); d = clave(t, [[-0.5, 15.4], [T.b, 16.6, out3], [T.c - 0.6, 17], [T.c, 16.2, io3]]); }
  const pon = (x, y, z, s) => { orbe.visible = true; orbe.position.set(x, y, z); orbe.scale.setScalar(Math.max(0.001, s)); orbe.rotation.set(0, t * 0.25, 0); gotas.forEach((o, i) => { const a = t * (0.75 + i * 0.09) + i * 1.05, R = s * (1.42 + 0.16 * Math.sin(t * 1.3 + i * 2)); o.visible = s > 0.05; o.position.set(x + Math.cos(a) * R, y + Math.sin(a * 0.9 + i) * R * 0.42, z + Math.sin(a) * R); o.scale.setScalar(Math.min(1, s)); }); E.punto.position.set(x - 1.6, y + 1.2, z + 2.6); E.punto.intensity = 14 * Math.min(1, s); };
  if (t > T.c && t < T.e) {
    const s = t - T.c, e = muelle(s - 0.1, 0.8, 3.2), m = io3(tr(t, T.d - 0.5, T.d + 0.6)), habla = tr(t, TR + 0.4, TR + 0.7) * (1 - tr(t, TR + 2.4, TR + 2.9)), sal = inn(tr(t, T.e - 0.6, T.e)); uA.value = 1 + 1.6 * Math.exp(-Math.max(0, s - 0.3) * 1.5) + habla * 0.5 * (0.6 + 0.4 * Math.sin(t * 11)); pon(0, mez(-0.6, 1.02, m), 0, Math.max(0, e) * mez(1.45, 0.62, m)); d = clave(t, [[T.c, 16.2], [T.c + 1.6, 15.4, out3], [T.d - 0.5, 15.9], [T.d + 0.8, 16.6, io3], [T.e - 0.6, 15.9], [T.e, 11.5, inn]]); foco = mez(1.2, 0.5, m); post.brillo.value = 0.3 + 0.7 * Math.exp(-Math.max(0, s - 0.35) * 3) * tr(t, T.c, T.c + 0.35);
    const p = muelle(t - TP, 1.05, 4.6), r = muelle(t - TR, 1.05, 4.6); preg.visible = t > TP; preg.position.set(0.3, mez(-3, -0.32, p), mez(2.5, 0.35, lim(p))); preg.rotation.set(mez(-0.9, -0.03, lim(p)), -0.09 + Math.sin(t * 0.8) * 0.03, -0.012); preg.scale.setScalar(Math.max(0.01, lim(p, 0, 1.05)));
    resp.visible = t > TR; resp.position.set(mez(0, -0.08, lim(r)), mez(1, -1.78, r), mez(0, 0.6, lim(r))); resp.rotation.set(mez(0.8, -0.05, lim(r)), 0.09 + Math.sin(t * 0.7 + 1) * 0.03, 0.012); resp.scale.setScalar(Math.max(0.01, 0.93 * lim(r, 0, 1.05))); post.velo.value.w = sal;
  }
  if (t >= T.e && t < T.f) { // La mesilla a las tres de la mañana
    mes.visible = true; orbe.visible = false; gotas.forEach((o) => { o.visible = false; }); const s = t - T.e, k = tr(t, T.e, T.f), z = io3(tr(s, 0.5, 3)); mes.u.sup.value = 0.85; mes.u.luz.value = 1; mes.u.par.value.set(mez(0.025, -0.025, k), mez(-0.01, 0.01, k)); mes.u.brillo.value = 1.15; enc(mez(0.5, 0.545, z), mez(0.5, 0.592, z), mez(1.04, 2.5, z) + k * 0.06, t); post.vin.value = 0.4; post.brillo.value = 0.3; lente.apertura = 0.03; post.velo.value.w = Math.max(1 - tr(s, 0, 0.55), inn(tr(t, T.f - 0.4, T.f)));
  } else if (t < T.g) {
    if (t >= T.f) {
      const s = t - T.f, e = out(tr(s, -0.1, 1.2)), sal = inn(tr(t, T.g - 0.5, T.g)), n = muelle(t - TN, 1.05, 4.6), a = muelle(t - TA, 1.05, 4.4); uA.value = 1 + 0.6 * tr(t, TN, TN + 0.3) * (1 - tr(t, TN + 1, TN + 1.6)) + 1.1 * tr(t, TA - 0.25, TA) * Math.exp(-Math.max(0, t - TA) * 2); pon(0, 1.0, 0, mez(0.2, 0.62, e)); d = mez(17.4, 16.4, out3(tr(s, 0, 2.5))) - sal * 3; foco = 0.5; post.velo.value.w = 1 - tr(s, 0, 0.5);
      nose.visible = t > TN; const b = io3(tr(t, TA - 0.1, TA + 0.6)); nose.position.set(-0.12, mez(1, -0.42, n), mez(0, 0.3, lim(n)) - b * 0.25); nose.rotation.set(-0.03, 0.08, 0.01); nose.scale.setScalar(Math.max(0.01, lim(n, 0, 1.05)) * mez(1, 0.94, b));
      aviso.visible = t > TA; aviso.position.set(0.04, mez(-4.2, -2.0, a), mez(3, 0.75, lim(a))); aviso.rotation.set(mez(-1, -0.05, lim(a)), -0.07 + Math.sin(t * 0.8) * 0.03, -0.01 + 0.035 * Math.exp(-Math.max(0, t - TA - 0.5) * 3) * Math.sin((t - TA) * 26));
    }
    mira(Math.sin(t * 0.4) * 0.4, 0.05, d, 0, 0, 0); flota(t, 0.9); lente.foco = cam.position.z - foco;
  }
  if (cierre(t)) { E.tonos(0x0c1642, 0x020309, 0x0a0503); post.brillo.value = 0.34; post.velo.value.set(1, 0.72, 0.42, 0.55 * (1 - out3(tr(t, T.g, T.g + 0.7)))); }
  void nace;
}
const A1 = ['Hola. Sí, mañana abrimos', 'a las 9:00.'], A2 = ['Hecho: mesa para 2,', 'mañana a las 9:30.'];
function chat(g, t) {
  const s = t - T.e; degr(g, PW, PH, '#101A45', '#0A1030'); txt(g, '03:12', PW / 2, 190, F(500, 170, 'Titulo'), '#FFF1DF', 'center', -2); txt(g, 'Tu negocio · contesta el asistente', PW / 2, 330, F(560, 44), '#F0BD92', 'center'); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(50, 400, 770, 3);
  const G = (y, L, yo, k, esc = 1) => { if (k <= 0) return; const e = out3(lim(k * 3)); g.save(); g.globalAlpha = e; g.translate(0, (1 - e) * 60); g.font = F(560, 60); const w = Math.max(...L.map((q) => g.measureText(q).width)) + 90, h = L.length * 78 + 66, x = yo ? PW - 44 - w : 44; caja(g, x, y, w, h, 48, yo ? '#2F49B8' : '#F7EBD8'); escribe(g, L, esc, x + 45, y + 74, 78, F(560, 60), yo ? '#fff' : '#141C3A'); g.restore(); };
  G(470, ['¿Abrís mañana?'], true, tr(s, 0.3, 1)); G(660, A1, false, tr(s, 1.1, 1.8), tr(s, 1.3, 2)); G(930, ['Pues quiero mesa', 'para 2 a las 9:30'], true, tr(s, 2.3, 3)); G(1200, A2, false, tr(s, 3, 3.7), tr(s, 3.2, 3.9)); caja(g, 44, 1690, 782, 124, 62, 'rgba(255,255,255,.1)'); txt(g, 'Escribe un mensaje', 100, 1754, F(500, 50), '#8E9AD0');
}
const pinta = (t) => { if (t > TR - 0.1 && t < T.e) pintaResp(t); if (t >= T.e - 0.1 && t < T.f + 0.1) { chat(ui.g, t); ui.t.needsUpdate = true; } };
listo(E, { dur: DUR, mueve, pinta, portada: 2.8, muestras: (t) => ([0, T.b, T.c - 0.6, T.c + 0.3, TP, TR, T.e - 0.4, T.f, TN, TA, T.g].some((a) => t > a - 0.2 && t < a + 0.9) ? 1.5 : 0.9), extra: { T, TQ, TP, TR, TN, TA } });
void io;
