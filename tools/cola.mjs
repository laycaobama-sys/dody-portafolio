// La cola de Instagram. Sin dependencias, porque también la lee la tarea de la nube que publica.
//   node tools/cola.mjs            → el calendario completo
//   node tools/cola.mjs toca       → en JSON, lo que ya tiene fecha cumplida (la más antigua primero), con sus enlaces, textos y descripciones
//   node tools/cola.mjs historia   → en JSON, la historia de hoy, si la hay
//   node tools/cola.mjs archivos   → comprueba que están todas las imágenes y vídeos de lo que queda por publicar. Se ejecuta antes de cada publicación de la web
import fs from 'node:fs';

export const WEB = 'https://ibraguimovstudio.com/ig/', MARGEN = 4;
const plan = JSON.parse(fs.readFileSync(new URL('../contenido/instagram.json', import.meta.url), 'utf8'));
export const cola = plan.publicaciones, historias = plan.historias_con_fecha ?? [];
export const piezas = (x) => (x.tipo === 'reel' ? [`${x.id}.mp4`, `${x.id}.jpg`] : x.laminas.map((_, i) => `${x.id}-${i + 1}.jpg`));
// Solo lo de los últimos días: si algo se quedó muy atrás, no se publica de golpe
export const toca = (ahora) => cola.filter((x) => { const d = ahora - new Date(x.fecha); return d >= 0 && d < MARGEN * 864e5; });
export const ficha = (x) => ({
  id: x.id, fecha: x.fecha, tipo: x.tipo, hecho_con_ia: x.ia === true,
  ...(x.tipo === 'reel' ? { video_url: `${WEB}${x.id}.mp4`, cover_url: `${WEB}${x.id}.jpg` } : { imagenes: x.laminas.map((l, i) => ({ image_url: `${WEB}${x.id}-${i + 1}.jpg`, alt_text: l.alt })) }),
  empieza_por: x.texto.split('\n')[0].slice(0, 60), caption: x.texto,
});

// Una historia solo vale el mismo día: si la tarea llega más de tres horas tarde, no se publica
export const historia = (ahora) => historias.filter((x) => { const d = ahora - new Date(x.fecha); return d >= 0 && d < 3 * 36e5; }).map((x) => ({ id: x.id, fecha: x.fecha, image_url: `${WEB}${x.id}.jpg`, hecho_con_ia: x.ia === true }));

const orden = process.argv[1]?.endsWith('cola.mjs') ? process.argv[2] ?? 'ver' : '';
if (orden === 'toca') console.log(JSON.stringify(toca(new Date()).map(ficha), null, 1));
if (orden === 'historia') console.log(JSON.stringify(historia(new Date()), null, 1));
if (orden === 'ver') for (const x of cola) console.log(new Date(x.fecha).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).padEnd(24), x.tipo.padEnd(10), x.id);
if (orden === 'archivos') {
  const faltan = cola.filter((x) => Date.now() - new Date(x.fecha) < MARGEN * 864e5).flatMap(piezas).concat(historias.filter((x) => Date.now() - new Date(x.fecha) < 864e5).map((x) => `${x.id}.jpg`)).filter((f) => !fs.existsSync(`public/ig/${f}`));
  if (faltan.length) { console.error(`Faltan ${faltan.length} archivos de Instagram en public/ig: ${faltan.join(', ')}\nSe crean con «npm run instagram» y «npm run reels».`); process.exitCode = 1; } else console.log('Están todos los archivos de Instagram');
}
