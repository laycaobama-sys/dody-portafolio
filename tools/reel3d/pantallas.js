// Lo que se ve en el móvil y en las tarjetas del reel «Cerrado». Todo es un ejemplo inventado: no representa a ningún negocio real.
import * as THREE from 'three';
import { azar, inn, io3, lim, mez, muelle, out, out3, tr } from './motor.js';

export const PW = 870, PH = 1890;
const F = (p, s, f = 'Hanken') => `${p} ${s}px ${f}`;
export function lienzoTextura(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { c, g: c.getContext('2d'), t };
}
export const caja = (g, x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } };
const txt = (g, s, x, y, font, color, al = 'left', esp = 0) => { g.font = font; g.letterSpacing = `${esp}px`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); };
const WA = new Path2D('M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z');
const wa = (g, x, y, s, c = '#25D366') => { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.fillStyle = c; g.fill(WA); g.restore(); };
function lupa(g, x, y, s, c) { g.strokeStyle = c; g.lineWidth = s * 0.13; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, s * 0.36, 0, 7); g.moveTo(x + s * 0.27, y + s * 0.27); g.lineTo(x + s * 0.52, y + s * 0.52); g.stroke(); }
function estado(g, hora, c) {
  txt(g, hora, 96, 62, F(650, 38), c);
  for (let i = 0; i < 4; i++) caja(g, 636 + i * 15, 72 - i * 7, 9, 10 + i * 7, 3, c);
  g.strokeStyle = c; g.lineWidth = 3.5; g.beginPath(); g.roundRect(722, 45, 58, 31, 9); g.stroke(); caja(g, 728, 51, 34, 19, 5, c); caja(g, 784, 54, 5, 13, 2, c);
  caja(g, PW / 2 - 118, 28, 236, 66, 33, '#000');
}
const toque = (g, x, y, t, t0) => { const a = tr(t, t0 - 0.28, t0), b = tr(t, t0, t0 + 0.4); if (a <= 0 || b >= 1) return; g.fillStyle = `rgba(40,70,190,${0.34 * a * (1 - b)})`; g.beginPath(); g.arc(x, y, mez(74, 48, out3(a)) + b * 60, 0, 7); g.fill(); g.strokeStyle = `rgba(255,255,255,${0.9 * a * (1 - b)})`; g.lineWidth = 5; g.stroke(); };

/** Ondas de pelo en cobre: la «foto» de la web de ejemplo, dibujada aquí. */
let pelo;
function cabello() {
  if (pelo) return pelo;
  const c = document.createElement('canvas'); c.width = PW; c.height = 1120; const g = c.getContext('2d'), r = azar(8);
  const f = g.createLinearGradient(0, 0, PW, 1120); f.addColorStop(0, '#2b130b'); f.addColorStop(0.5, '#5a2a14'); f.addColorStop(1, '#160a07'); g.fillStyle = f; g.fillRect(0, 0, PW, 1120);
  for (let i = 0; i < 2600; i++) {
    const k = r(), x = mez(-260, PW + 200, k), b = Math.sin(k * 9 + 0.6), l = 34 + 30 * Math.max(0, b) + r() * 16;
    g.strokeStyle = `hsla(${18 + r() * 14},${58 + r() * 22}%,${l}%,${0.1 + r() * 0.3})`; g.lineWidth = 0.7 + r() * 2.2; g.beginPath(); g.moveTo(x + 120, -20);
    const d = (r() - 0.5) * 46; g.bezierCurveTo(x - 210 + d, 300, x + 330 + d, 480, x + 30 + d, 760); g.bezierCurveTo(x - 130 + d, 930, x + 90, 1040, x - 40 + d * 2, 1150); g.stroke();
  }
  const s = g.createLinearGradient(0, 350, 0, 1120); s.addColorStop(0, 'rgba(14,8,6,0)'); s.addColorStop(0.75, 'rgba(14,8,6,.8)'); s.addColorStop(1, '#0e0806'); g.fillStyle = s; g.fillRect(0, 0, PW, 1120);
  return (pelo = c);
}
export function webNueva(g, t = 0, w = PW, h = PH) {
  g.fillStyle = '#0e0806'; g.fillRect(0, 0, w, h);
  g.save(); g.translate(0, -Math.sin(t * 0.5) * 14); g.drawImage(cabello(), -20, -20, w + 40, 1160); g.restore();
  txt(g, 'Tu negocio', 60, 168, F(500, 54, 'Titulo'), '#FFF3E6'); g.strokeStyle = '#FFF3E6'; g.lineWidth = 5; g.lineCap = 'round'; for (const y of [156, 178]) { g.beginPath(); g.moveTo(752, y); g.lineTo(806, y); g.stroke(); }
  txt(g, 'Tu pelo,', 60, 806, F(500, 146, 'Titulo'), '#FFF3E6', 'left', -3); txt(g, 'en buenas', 60, 948, F(500, 146, 'Cursiva'), '#F2BC90', 'left', -3); txt(g, 'manos.', 60, 1090, F(500, 146, 'Cursiva'), '#F2BC90', 'left', -3);
  caja(g, 60, 1212, 750, 134, 67, '#E9AE80'); txt(g, 'Reservar cita', w / 2, 1280, F(650, 50), '#1B0E08', 'center');
  [['Corte', '30 min'], ['Color', '90 min'], ['Barba', '20 min']].forEach(([a, b], i) => { const y = 1450 + i * 132; g.fillStyle = 'rgba(255,235,215,.16)'; g.fillRect(60, y - 66, 750, 2); txt(g, a, 60, y, F(560, 46), '#FFF3E6'); txt(g, b, 810, y, F(500, 40), '#CDB6A4', 'right'); });
}
const RES = [['Tu negocio', 'Peluquería · a 200 m'], ['Otra peluquería', 'Peluquería · a 900 m'], ['Una tercera', 'Peluquería · a 1,4 km']];
export const BUSCA = 'peluquería cerca de mí';
/** Primer acto: busca, abre tu web, no carga y reserva en otra. */
export function actoUno(g, t) {
  const T = { escribe: 4.2, lista: 5.35, toca1: 6.15, falla: 7.35, vuelve: 7.95, toca2: 8.25, hecho: 8.5 };
  const fondo = () => { g.fillStyle = '#0D1120'; g.fillRect(0, 0, PW, PH); };
  if (t < T.toca1 + 0.12 || (t >= T.vuelve && t < T.hecho)) {
    fondo(); const n = Math.round(lim((t - T.escribe) / 0.95) * BUSCA.length), k = out(tr(t, T.lista - 0.05, T.lista + 0.5)), y0 = mez(760, 232, k);
    if (k < 0.98) { g.globalAlpha = 1 - k; txt(g, '¿Qué buscas?', PW / 2, y0 - 190, F(500, 96, 'Titulo'), '#FFF5EA', 'center', -2); g.globalAlpha = 1; }
    caja(g, 44, y0 - 66, 782, 132, 66, '#232A44'); lupa(g, 112, y0 - 4, 48, '#AEB9E6');
    const s = BUSCA.slice(0, n); txt(g, s || 'Buscar', 166, y0 + 2, F(520, 46), n ? '#FFFFFF' : '#8E98BE'); if (Math.floor(t * 2.6) % 2 === 0 || (n && n < BUSCA.length)) { const w = n ? g.measureText(s).width : 0; caja(g, 172 + w, y0 - 28, 5, 56, 2, '#F2BC90'); }
    RES.forEach(([a, b], i) => {
      const e = t >= T.vuelve ? 1 : muelle(t - T.lista - 0.08 - i * 0.09, 1.1, 6.5); if (e <= 0) return; const y = 372 + i * 400 + (1 - e) * 260;
      g.globalAlpha = lim(e * 1.6); caja(g, 44, y, 782, 366, 44, '#1A2036');
      const h = [['#3A4A8C', '#1E2850'], ['#8A5233', '#3C2114'], ['#40506E', '#222C42']][i], gr = g.createLinearGradient(44, y, 826, y + 200); gr.addColorStop(0, h[0]); gr.addColorStop(1, h[1]); g.save(); caja(g, 44, y, 782, 366, 44); g.clip(); g.fillStyle = gr; g.fillRect(44, y, 782, 172);
      g.globalAlpha *= 0.5; g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 3; for (let q = 0; q < 9; q++) { g.beginPath(); g.arc(700 - i * 260, y + 210, 40 + q * 34, 0, 7); g.stroke(); } g.restore(); g.globalAlpha = lim(e * 1.6);
      txt(g, a, 84, y + 232, F(650, 50), '#FFFFFF'); txt(g, b, 84, y + 300, F(500, 37), '#AAB3D2'); caja(g, 632, y + 212, 154, 84, 42, i === 1 ? '#F2BC90' : '#2C3557'); txt(g, 'Abrir', 709, y + 255, F(620, 36), i === 1 ? '#1B0E08' : '#DDE3FA', 'center'); g.globalAlpha = 1;
    });
    toque(g, 700, 372 + 255, t, T.toca1); if (t >= T.vuelve) toque(g, 700, 772 + 255, t, T.toca2);
    estado(g, '23:47', '#fff');
  }
  if (t >= T.toca1 + 0.02 && t < T.vuelve + 0.02) { // La página que no llega a abrirse
    const k = out(tr(t, T.toca1 + 0.02, T.toca1 + 0.45)); g.save(); const w = mez(700, PW, k), h = mez(300, PH, k); g.globalAlpha = lim(k * 3); caja(g, (PW - w) / 2, mez(380, 0, k), w, h, mez(44, 0, k)); g.clip();
    g.fillStyle = '#F4F2EF'; g.fillRect(0, 0, PW, PH); caja(g, 44, 134, 782, 104, 52, '#E4E1DD'); txt(g, 'Tu negocio', PW / 2, 188, F(580, 42), '#3A3A42', 'center');
    const p = 0.34 * out(tr(t, T.toca1 + 0.2, T.toca1 + 0.9)) + 0.04 * tr(t, 7, T.falla); caja(g, 0, 262, PW * p, 9, 4, '#3552D8');
    if (t < T.falla) { g.save(); g.translate(PW / 2, 880); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); caja(g, -7, -84, 14, 42, 7, `rgba(70,72,84,${0.14 + 0.72 * ((i - Math.floor(t * 13) + 1200) % 12) / 12})`); } g.restore(); }
    else { const e = muelle(t - T.falla, 1.8, 7); g.save(); g.translate(PW / 2, 760); g.scale(e, e); g.fillStyle = '#C93A2E'; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 19; g.lineCap = 'round'; g.beginPath(); g.moveTo(-36, -36); g.lineTo(36, 36); g.moveTo(36, -36); g.lineTo(-36, 36); g.stroke(); g.restore(); g.globalAlpha = tr(t, T.falla, T.falla + 0.15); txt(g, 'No se puede', PW / 2, 965, F(500, 86, 'Titulo'), '#22222A', 'center', -1); txt(g, 'abrir la página', PW / 2, 1060, F(500, 86, 'Titulo'), '#22222A', 'center', -1); g.globalAlpha = 1; }
    estado(g, '23:47', '#22222A'); g.restore();
  }
  if (t >= T.hecho) { fondo(); hecho(g, t - T.hecho); estado(g, '23:48', '#fff'); }
}
function hecho(g, s) {
  const e = muelle(s, 1.7, 6.5), gr = g.createRadialGradient(PW / 2, 760, 0, PW / 2, 760, 800); gr.addColorStop(0, '#14533A'); gr.addColorStop(1, '#0D1120'); g.fillStyle = gr; g.fillRect(0, 0, PW, PH);
  g.save(); g.translate(PW / 2, 700); g.scale(e, e); g.fillStyle = '#2FC377'; g.beginPath(); g.arc(0, 0, 140, 0, 7); g.fill(); g.restore();
  const k = out3(tr(s, 0.06, 0.3)); g.strokeStyle = '#fff'; g.lineWidth = 25; g.lineCap = g.lineJoin = 'round'; g.setLineDash([215 * k, 400]); g.beginPath(); g.moveTo(PW / 2 - 62, 706); g.lineTo(PW / 2 - 16, 750); g.lineTo(PW / 2 + 66, 656); if (k > 0.02) g.stroke(); g.setLineDash([]);
  g.globalAlpha = tr(s, 0.05, 0.2); txt(g, 'Cita reservada', PW / 2, 960, F(500, 104, 'Titulo'), '#fff', 'center', -2); txt(g, 'en otra peluquería', PW / 2, 1062, F(520, 52), '#B9E8D0', 'center'); g.globalAlpha = 1;
}
/** Pantalla de bloqueo de noche, con el móvil en silencio mientras llegan avisos. */
export function bloqueo(g, t, hora) {
  const gr = g.createLinearGradient(0, 0, PW, PH); gr.addColorStop(0, '#101B45'); gr.addColorStop(0.5, '#0A0F26'); gr.addColorStop(1, '#3B1E12'); g.fillStyle = gr; g.fillRect(0, 0, PW, PH);
  g.lineWidth = 2.4; for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${mez(236, 120, i / 26)},${mez(170, 140, i / 26)},${mez(120, 255, i / 26)},.32)`; g.beginPath(); g.moveTo(-40, 1300 + i * 26); g.bezierCurveTo(260, 780 + i * 34 + Math.sin(t + i * 0.2) * 20, 520, 1650 + i * 6, 920, 900 + i * 40); g.stroke(); }
  txt(g, hora, PW / 2, 268, F(400, 196, 'Titulo'), '#FFF5EA', 'center', -6); estado(g, '', '#fff');
}
/* ---------- Tarjetas que flotan ---------- */
export function tarjetaGoogle(g, w, h) {
  caja(g, 0, 0, w, h, 0, '#F7F5F2'); caja(g, 44, 44, w - 88, 104, 52, '#E6E3DF'); lupa(g, 104, 94, 42, '#5B6275'); txt(g, BUSCA, 154, 98, F(540, 42), '#23262F');
  txt(g, 'Tu negocio', 48, 228, F(650, 60), '#23389E'); txt(g, 'Peluquería · Abierto ahora', 48, 298, F(520, 40), '#4B4F5C');
  ['Reservar', 'Cómo llegar', 'Llamar'].forEach((s, i) => { const x = 48 + [0, 236, 520][i], l = [216, 264, 206][i]; caja(g, x, 352, l, 82, 41, i ? '#E3E6F3' : '#23389E'); txt(g, s, x + l / 2, 395, F(600, 36), i ? '#23389E' : '#fff', 'center'); });
}
export function tarjetaWhatsapp(g, w, h) {
  caja(g, 0, 0, w, h, 0, '#0F2A20'); wa(g, 44, 38, 70); txt(g, 'Pedido de cita', 138, 74, F(620, 42), '#E9FFF3'); txt(g, '23:51', w - 48, 74, F(500, 34), '#8FC3AA', 'right');
  caja(g, 44, 136, w - 88, h - 180, 34, '#D8F8C6'); ['Hola, quiero reservar:', 'Corte y color', 'Mañana, 10:30'].forEach((s, i) => txt(g, s, 84, 194 + i * 66, F(i ? 660 : 500, 43), '#10251A'));
}
export function aviso(g, w, h, [a, b, hora]) {
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#27336A'); f.addColorStop(1, '#18203F'); g.fillStyle = f; g.fillRect(0, 0, w, h);
  caja(g, 38, h / 2 - 58, 116, 116, 32, '#1FAF57'); wa(g, 62, h / 2 - 34, 68, '#fff'); txt(g, a, 190, h / 2 - 32, F(660, 46), '#fff'); txt(g, b, 190, h / 2 + 34, F(500, 42), '#D3DAF5'); txt(g, hora, w - 44, h / 2 - 32, F(500, 34), '#A9B4DE', 'right');
}
export { inn, io3 };
