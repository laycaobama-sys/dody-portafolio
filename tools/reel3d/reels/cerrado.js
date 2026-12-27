// «Cerrado» con ritmo pausado: el mismo reel, con el tiempo estirado donde hay que leer.
import { lim, mez } from '../motor.js';
import { DUR, muestras, T } from '../escena.js';

const V = [[0, 1.3], [3.3, 1.3], [3.7, 1.35], [8.1, 1.35], [8.45, 2.1], [9.05, 2.1], [9.5, 1.24], [23.6, 1.24], [24.6, 1.05], [DUR, 1.05]]; // cuánto dura cada segundo original
const ritmo = (o) => { for (let i = 1; i < V.length; i++) if (o <= V[i][0]) { const k = lim((o - V[i - 1][0]) / (V[i][0] - V[i - 1][0])); return mez(V[i - 1][1], V[i][1], k * k * (3 - 2 * k)); } return 1; };
const PASO = 0.005, mapa = [0]; for (let o = PASO; o <= DUR + 1e-9; o += PASO) mapa.push(mapa[mapa.length - 1] + ritmo(o - PASO / 2) * PASO);
const dur = Math.floor(mapa[mapa.length - 1] * 60) / 60;
const orig = (t) => { let a = 0, b = mapa.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (mapa[m] <= t) a = m; else b = m; } return (a + lim((t - mapa[a]) / (mapa[b] - mapa[a]))) * PASO; };
const viejo = window.foto;
window.foto = (t, n, q) => { const o = orig(t); return viejo(o, muestras(o, n), q); };
window.datos = { ...window.datos, dur, portada: mapa[Math.round(2.1 / PASO)], paso: PASO, mapa: mapa.map((v) => +v.toFixed(4)), T };
