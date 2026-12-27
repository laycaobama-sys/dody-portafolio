// «La llamada»: cine. El teléfono suena en plena cocina, nadie lo coge y la mesa se queda vacía; después, la reserva se hace sola.
import { THREE, telefono, F, txt, malla, grupo, MAT, estudio, listo, textura, homografia, foto, motas, capaProf, fondoProf, clip, tarjeta, firma, lienzoTextura, caja, lim, mez, tr, out, out3, inn, io, io3, muelle, clave, copper } from '../kit.js';

const E = estudio(), { scene, cam, lente, post, mira, flota, temblor } = E, X = E.frase;
const T = { b: 7.4, c: 13.9, d: 21.4, e: 26.2, f: 31 }, DUR = 37;
const PW = 870, PH = 1890, ui = lienzoTextura(PW, PH), tab = lienzoTextura(1440, 1080);
const pista = await (await fetch(`${MAT}pista-cocina.json`)).json(), coc = clip('cocina', 358), per = clip('persiana', 358);
const [tR, tM, tP] = await Promise.all(['restaurante', 'manos', 'panaderia'].map((n) => textura(`${MAT}${n}.jpg`)));
const cocina = foto({ pantalla: ui.t, esquinas: pista[0], aspecto: 0.47, redondo: 0.05 }), rest = foto({ prof: (g) => { fondoProf(g, 0.15, 0.95, 0.3, 1); } }), persiana = foto();
const manos = foto({ pantalla: ui.t, esquinas: [[0.188, 0.3269], [0.5093, 0.2799], [0.7819, 0.6696], [0.4636, 0.7336]], aspecto: 0.46, redondo: 0.055, prof: (g) => { fondoProf(g, 0.12, 0.45, 0.3, 1); capaProf(g, 0.92, [[0.14, 0.3], [0.5, 0.25], [0.95, 0.5], [1, 0.8], [0.62, 0.78], [0.62, 1], [0.24, 1], [0.12, 0.6]]); } });
const pan = foto({ pantalla: tab.t, esquinas: [[0.1807, 0.3963], [0.4657, 0.3744], [0.5205, 0.51], [0.237, 0.5427]], aspecto: 1.33, redondo: 0.02, prof: (g) => { fondoProf(g, 0.1, 0.95, 0.35, 0.95); capaProf(g, 0.72, [[0.7, 0.1], [1, 0], [1, 0.62], [0.55, 0.62]]); capaProf(g, 0.6, [[0.14, 0.36], [0.5, 0.34], [0.55, 0.56], [0.2, 0.58]]); } });
rest.u.a.value = tR; manos.u.a.value = tM; pan.u.a.value = tP; manos.u.umbral.value.set(0.75, 0.95); pan.u.umbral.value.set(0.35, 0.6);
const polvo = motas(80, 4), mundo = grupo(cocina, rest, manos, pan, persiana, polvo); scene.add(mundo);
E.tonos(0x0a1230, 0x020308); scene.environmentIntensity = 0.9;

/* Llamadas perdidas: tres cristales que caen */
const perdida = (hora) => (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#2B3358'); f.addColorStop(1, '#151A33'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = '#E2483C'; g.beginPath(); g.arc(118, h / 2, 62, 0, 7); g.fill(); g.save(); g.translate(118, h / 2); g.rotate(2.356); telefono(g, 74, '#fff'); g.restore(); txt(g, 'Llamada perdida', 216, h / 2 - 32, F(660, 50), '#fff'); txt(g, 'Querían reservar', 216, h / 2 + 38, F(500, 42), '#C5CCEA'); txt(g, hora, w - 48, h / 2 - 32, F(500, 38), '#AEB7DD', 'right'); };
const LL = ['20:41', '20:52', '21:07'].map((h) => tarjeta(4.5, 1.12, 0.3, 960, 240, perdida(h), { brillo: 1.02 })), TL = [T.b + 0.55, T.b + 1.15, T.b + 1.75]; scene.add(...LL);

const textos = [
  X('Suena|el teléfono.', { y: 610, tam: 142, t0: -0.5, t1: 2.75 }), X('Y tú, con las manos|*en la masa.*', { y: 610, tam: 112, t0: 3.2, t1: 6.6 }),
  X('Tres llamadas|*perdidas.*', { y: 610, tam: 132, t0: T.b + 0.35, t1: T.b + 3 }), X('Tres mesas|*vacías.*', { y: 610, tam: 142, t0: T.b + 3.5, t1: T.c - 0.55 }),
  X('¿Y si la reserva|se hiciera *sola?*', { y: 655, tam: 116, t0: T.c + 0.3, t1: T.c + 3.5, color: 0x141c3a, cobre: { color: 0xa9552a, color2: 0x7c3614 } }), X('Sin llamar.|Sin *esperar.*', { y: 655, tam: 124, t0: T.c + 4, t1: T.d - 0.55, color: 0x141c3a, cobre: { color: 0xa9552a, color2: 0x7c3614 } }),
  X('Y a ti te llega|*todo en orden.*', { y: 640, tam: 122, t0: T.d + 0.75, t1: T.e - 0.6 }), X('Datos de ejemplo', { y: 478, tam: 29, fuente: 'Hanken', peso: 520, color: 0xe9dccb, t0: T.d + 1.1, t1: T.e - 0.6, esp: 0 }),
  X('Mañana abres con|*la agenda hecha.*', { y: 640, tam: 116, t0: T.e + 0.45, t1: T.f - 0.65 }),
];
const cierre = firma(E, T.f, 'RESERVAS', 'y te enseño cómo quedaría|en tu negocio', {});
const P = (u, v) => [(u - 0.5) * 9, (0.5 - v) * 16];
/** Encuadre de una foto: centro en 0..1 y acercamiento (1 = foto entera). */
const encuadra = (F_, u, v, z, t, k = 1, rz = 0) => { const d = 16 / 0.4987 / z; let [x, y] = P(u, v); const mx = Math.max(0, 4.5 - d * 0.1403 - 0.1), my = Math.max(0, 8 - d * 0.2493 - 0.1); x = lim(x, -mx, mx); y = lim(y, -my, my); mira(x, y, d, x, y, 0, rz); lente.foco = d; const q = Math.min(1, (z - 1) * 7); const fx = Math.sin(t * 0.7) * 0.05 * k * q, fy = Math.sin(t * 0.55 + 1) * 0.05 * k * q; cam.position.x += fx; cam.position.y += fy; };

function mueve(t) {
  for (const f of textos) f(t);
  for (const q of [cocina, rest, manos, pan, persiana]) q.visible = false; for (const l of LL) l.visible = false; polvo.visible = t < T.f; polvo.anda(t); polvo.material.color.set(0xffd9a8); polvo.material.opacity = 0.4; E.punto.intensity = 0; E.sol.intensity = 2.4; lente.apertura = 0.05; let velo = 0, brillo = 0.4; post.velo.value.set(0.002, 0.003, 0.01, 0); post.vin.value = 0.5; scene.environmentRotation.set(0, 0, 0);
  if (t < T.b) { // La cocina, con el móvil sonando
    cocina.visible = true; const u = cocina.u, son = Math.max(0, Math.sin(t * 5.2)) * (t < 6.35); u.sup.value = 0.86; u.luz.value = 0.95; u.halo.value.setRGB(0.35, 0.9, 0.6); u.hk.value = t < 6.35 ? 0.5 + 0.5 * son : 0.12; const q = pista[Math.round(lim((nCoc(t) - 1) / 357) * 119)]; u.hc.value.set((q[0][0] + q[2][0]) / 2, 1 - (q[0][1] + q[2][1]) / 2); u.hr.value = 26; u.brillo.value = 1.2;
    const z = inn(tr(t, 6.6, T.b)); encuadra(cocina, mez(0.5, 0.52, z), mez(0.5, 0.74, z), mez(1.03, 1.075, out3(tr(t, 0, 6))) + z * 2.4, t, 1); cam.position.x += son * Math.sin(t * 90) * 0.012; velo = inn(tr(t, 6.95, T.b));
  } else if (t < T.c) { // El restaurante vacío
    rest.visible = true; const k = tr(t, T.b, T.c), ap = tr(t, T.c - 1.0, T.c); rest.u.sup.value = 0.8; rest.u.luz.value = mez(1.25, 0.95, k); rest.u.halo.value.setRGB(1, 0.62, 0.3); rest.u.hc.value.set(0.747, 0.395); rest.u.hr.value = 30; rest.u.hk.value = 0.5 + 0.06 * Math.sin(t * 9) * Math.sin(t * 5.3) + inn(ap) * 26; rest.u.par.value.set(mez(0.03, -0.03, k), mez(-0.012, 0.012, k));
    encuadra(rest, mez(0.42, 0.6, io3(k)), mez(0.5, 0.56, io3(k)), mez(1.07, 1.2, io3(k)) + inn(ap) * 0.9, t); velo = Math.max(1 - tr(t, T.b, T.b + 0.45), 0);
    LL.forEach((c, i) => { const e = muelle(t - TL[i], 0.9, 4.2), sa = inn(tr(t, T.b + 3.1 + i * 0.1, T.b + 3.9 + i * 0.1)); c.visible = t > TL[i] && sa < 1; const cx = cam.position.x, cy = cam.position.y; c.position.set(cx + 0.02 * i, cy + mez(3.2, 0.62 - i * 1.32, e) - 1.1 - sa * 7, cam.position.z - 17 - (1 - lim(e)) * 3); c.rotation.set(mez(-1, -0.05, lim(e)) - sa * 1.4, 0.1 * Math.sin(t * 0.8 + i) + sa * 0.6, (i - 1) * 0.012 + sa * (i - 1) * 0.5); c.scale.setScalar(0.86); }); if (LL[0].visible) { lente.foco = mez(17, cam.position.z, io3(tr(t, T.b + 2.9, T.b + 3.8))); lente.apertura = 0.09; } E.sol.target.position.set(cam.position.x, cam.position.y, cam.position.z - 17);
    if (ap > 0) { post.velo.value.set(1, 0.93, 0.84, inn(tr(t, T.c - 0.35, T.c))); velo = post.velo.value.w; }
  } else if (t < T.d) { // La reserva, sin llamar
    manos.visible = true; const s = t - T.c, k = tr(t, T.c, T.d), z = inn(tr(t, T.d - 0.85, T.d)); manos.u.sup.value = 0.8; manos.u.noche.value.setRGB(0.86, 0.74, 0.6); manos.u.luz.value = 0.93; manos.u.par.value.set(mez(-0.028, 0.028, k), mez(0.012, -0.012, k)); manos.u.brillo.value = 0.98; post.vin.value = 0.22; brillo = 0.1; polvo.material.opacity = 0.25;
    encuadra(manos, mez(0.5, 0.485, z), mez(0.47, 0.5, z), mez(mez(1.14, 1.05, out3(tr(s, 0, 1.6))), 1.16, io3(tr(s, 1.6, 6.6))) + z * 2.6, t, 1, -z * 0.18); if (t < T.c + 0.7) { post.velo.value.set(1, 0.93, 0.84, 1 - out3(tr(t, T.c, T.c + 0.7))); velo = post.velo.value.w; } if (z > 0) { post.velo.value.set(0.06, 0.3, 0.19, inn(tr(t, T.d - 0.3, T.d))); velo = post.velo.value.w; }
  } else if (t < T.e) { // La tableta del mostrador
    pan.visible = true; const s = t - T.d, k = tr(t, T.d, T.e), e = out(tr(s, 0, 1.7)); pan.u.sup.value = 0.88; pan.u.luz.value = 0.92; pan.u.par.value.set(mez(0.03, -0.03, k), 0); pan.u.brillo.value = 0.95; post.vin.value = 0.35; brillo = 0.14; polvo.material.opacity = 0.35;
    encuadra(pan, mez(0.35, 0.44, e), mez(0.455, 0.5, e), mez(3.1, mez(1.3, 1.42, tr(s, 1, 5)), e), t); if (s < 0.4) { post.velo.value.set(0.06, 0.3, 0.19, 1 - tr(s, 0, 0.4)); velo = post.velo.value.w; } else velo = inn(tr(t, T.e - 0.45, T.e));
  } else if (t < T.f) { // Se levanta la persiana
    persiana.visible = true; const s = t - T.e, k = tr(t, T.e, T.f); persiana.u.sup.value = 0.7; persiana.u.luz.value = 1.05; encuadra(persiana, 0.5, mez(0.5, 0.52, k), mez(1.03, 1.12, k), t); velo = 1 - tr(s, 0, 0.5); brillo = mez(0.35, 0.6, k); if (t > T.f - 0.5) { post.velo.value.set(1, 0.72, 0.42, inn(tr(t, T.f - 0.5, T.f)) * 0.9); velo = post.velo.value.w; }
  }
  if (cierre(t)) { const s = t - T.f; E.tonos(0x14214f, 0x020308, 0x0b0503); post.velo.value.set(1, 0.72, 0.42, 0.9 * (1 - out3(tr(s, 0, 0.8)))); velo = post.velo.value.w; brillo = 0.34; E.uF.centro.value.set(0.5, 0.72); }
  post.velo.value.w = velo; post.brillo.value = brillo;
}
const nCoc = (t) => 1 + lim(t / T.b) * 318, nPer = (t) => 1 + lim((t - T.e) / (T.f - T.e)) * 330;
async function prepara(t) {
  if (t < T.b + 0.1) { const n = nCoc(t); cocina.u.a.value = await coc.trae(n); const q = pista[Math.round(lim((n - 1) / 357) * 119)]; homografia(q, cocina.u.H.value); }
  if (t > T.e - 0.1 && t < T.f + 0.1) persiana.u.a.value = await per.trae(nPer(t));
}
/* Pantallas */
function llamada(g, t) {
  const c = t >= 6.35, f = g.createLinearGradient(0, 0, 0, PH); f.addColorStop(0, c ? '#2A1020' : '#0E3B2E'); f.addColorStop(1, '#070B18'); g.fillStyle = f; g.fillRect(0, 0, PW, PH);
  if (!c) for (let i = 0; i < 4; i++) { const k = (t * 0.75 + i / 4) % 1; g.strokeStyle = `rgba(120,255,190,${0.5 * (1 - k)})`; g.lineWidth = 8; g.beginPath(); g.arc(PW / 2, 640, 170 + k * 330, 0, 7); g.stroke(); }
  g.fillStyle = c ? '#E2483C' : '#1FAF57'; g.beginPath(); g.arc(PW / 2, 640, 170, 0, 7); g.fill(); g.save(); g.translate(PW / 2, 640); g.rotate((c ? 2.356 : 0) + (c ? 0 : Math.sin(t * 34) * 0.12)); telefono(g, 190, '#fff'); g.restore();
  txt(g, c ? 'Llamada perdida' : 'Llamada entrante', PW / 2, 1010, F(660, 86), '#fff', 'center', -1); txt(g, c ? 'hace un momento' : 'Cliente nuevo', PW / 2, 1120, F(500, 60), c ? '#F1B7B0' : '#BFF0D6', 'center');
  if (!c) [['#E2483C', 220, 2.356], ['#1FAF57', 650, 0]].forEach(([k, x, r]) => { g.fillStyle = k; g.beginPath(); g.arc(x, 1560, 108, 0, 7); g.fill(); g.save(); g.translate(x, 1560); g.rotate(r); telefono(g, 116, '#fff'); g.restore(); });
}
const pulso = (g, x, y, t, t0) => { const a = tr(t, t0 - 0.35, t0), b = tr(t, t0, t0 + 0.5); if (a <= 0 || b >= 1) return; g.fillStyle = `rgba(20,28,58,${0.32 * a * (1 - b)})`; g.beginPath(); g.arc(x, y, mez(84, 52, out3(a)) + b * 64, 0, 7); g.fill(); };
const TC = [T.c + 1.9, T.c + 2.8, T.c + 3.75];
function reserva(g, t) {
  g.fillStyle = '#FBF5EC'; g.fillRect(0, 0, PW, PH); const h = t >= TC[2] + 0.12;
  if (!h) {
    txt(g, 'Tu restaurante', PW / 2, 210, F(500, 78, 'Titulo'), '#141C3A', 'center', -1); g.fillStyle = 'rgba(20,28,58,.12)'; g.fillRect(70, 290, 730, 3);
    txt(g, 'Reserva tu mesa', 70, 410, F(700, 66), '#141C3A'); txt(g, '¿Cuántos sois?', 70, 540, F(520, 46), '#5A6078');
    ['2', '3', '4', '5'].forEach((n, i) => { const x = 70 + i * 188, on = i === 2 && t >= TC[0]; caja(g, x, 590, 166, 150, 40, on ? '#B05E31' : '#EFE4D4'); txt(g, n, x + 83, 667, F(660, 66), on ? '#fff' : '#141C3A', 'center'); });
    txt(g, 'Hoy, ¿a qué hora?', 70, 860, F(520, 46), '#5A6078'); ['20:30', '21:00', '21:30', '22:00'].forEach((n, i) => { const x = 70 + (i % 2) * 376, y = 910 + (i >> 1) * 176, on = i === 1 && t >= TC[1]; caja(g, x, y, 354, 152, 40, on ? '#B05E31' : '#EFE4D4'); txt(g, n, x + 177, y + 78, F(640, 58), on ? '#fff' : '#141C3A', 'center'); });
    const ok = t >= TC[1]; caja(g, 70, 1400, 730, 170, 85, ok ? '#141C3A' : '#B9B4AE'); txt(g, 'Reservar mesa', PW / 2, 1487, F(660, 60), '#fff', 'center'); txt(g, 'Sin llamadas. Sin registro.', PW / 2, 1660, F(500, 42), '#7B7F92', 'center');
    pulso(g, 70 + 376 + 83, 667, t, TC[0]); pulso(g, 623, 988, t, TC[1]); pulso(g, PW / 2, 1487, t, TC[2]);
  } else {
    const s = t - TC[2] - 0.12, e = muelle(s, 1.3, 5.5), r = out3(tr(s, 0, 0.6)) * 2100; g.fillStyle = '#1E7A52'; g.beginPath(); g.arc(PW / 2, 1487, r, 0, 7); g.fill();
    g.save(); g.translate(PW / 2, 640); g.scale(e, e); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 165, 0, 7); g.fill(); g.restore(); const k = out3(tr(s, 0.25, 0.7)); g.strokeStyle = '#1E7A52'; g.lineWidth = 32; g.lineCap = g.lineJoin = 'round'; g.setLineDash([260 * k, 500]); g.beginPath(); g.moveTo(PW / 2 - 74, 648); g.lineTo(PW / 2 - 18, 702); g.lineTo(PW / 2 + 80, 586); if (k > 0.02) g.stroke(); g.setLineDash([]);
    g.globalAlpha = tr(s, 0.25, 0.6); txt(g, 'Mesa reservada', PW / 2, 960, F(500, 112, 'Titulo'), '#fff', 'center', -2); txt(g, 'Hoy, 21:00 · 4 personas', PW / 2, 1080, F(560, 58), '#D5F3E3', 'center'); g.globalAlpha = 1;
  }
}
const FILAS = [['18:00', 'Encargo · 2 hogazas', 'Recoge en tienda'], ['20:30', 'Mesa para 2', 'Junto a la ventana'], ['21:00', 'Mesa para 4', 'Reserva desde la web'], ['21:30', 'Mesa para 3', 'Trona para bebé']];
function agenda(g, t) {
  g.fillStyle = '#FBF5EC'; g.fillRect(0, 0, 1440, 1080); caja(g, 0, 0, 1440, 190, 0, '#141C3A'); txt(g, 'Hoy', 70, 98, F(500, 104, 'Titulo'), '#FFF5EA'); txt(g, 'Pedidos y reservas', 1370, 98, F(560, 54), '#F0BD92', 'right');
  const s = t - (T.d + 1.35), e = muelle(s, 0.95, 5), ab = lim(e, 0, 1.1); let y = 240;
  FILAS.forEach(([h, a, b], i) => { const nueva = i === 2, al = nueva ? Math.max(0.001, ab) : 1; if (nueva && s <= 0) return; g.save(); g.globalAlpha = nueva ? lim(s * 5) : 1; caja(g, 50, y, 1340, 184 * al, 36, nueva ? '#1E7A52' : '#F0E5D5'); if (al > 0.6) { txt(g, h, 100, y + 92 * al, F(680, 70), nueva ? '#fff' : '#B05E31'); txt(g, a, 360, y + 66 * al, F(660, 60), nueva ? '#fff' : '#141C3A'); txt(g, b, 360, y + 130 * al, F(500, 44), nueva ? '#D5F3E3' : '#6A6E80'); if (nueva) { caja(g, 1140, y + 52 * al, 200, 80, 40, '#fff'); txt(g, 'Nueva', 1240, y + 94 * al, F(660, 46), '#1E7A52', 'center'); } } g.restore(); y += (nueva ? 206 * al : 206); });
}
let ult = '';
function pinta(t) { let c = ''; if (t < T.b) { llamada(ui.g, t); c = 'l' + t; } else if (t >= T.c && t < T.d) { reserva(ui.g, t); c = 'r' + t; } if (c && c !== ult) { ui.t.needsUpdate = true; ult = c; } if (t >= T.d && t < T.e) { agenda(tab.g, t); tab.t.needsUpdate = true; } }
const r = (t, a, b) => t >= a && t < b;
listo(E, { dur: DUR, mueve, pinta, prepara, portada: 4.7, muestras: (t) => (r(t, 6.7, T.b + 0.2) || r(t, T.c - 1, T.c + 0.2) || r(t, T.d - 0.9, T.d + 0.8) ? 1.5 : r(t, T.b, T.b + 4.2) ? 1.2 : 0.6), extra: { T, TL, TC } });
void THREE; void malla; void out; void io; void temblor; void flota; void copper; void clave;
