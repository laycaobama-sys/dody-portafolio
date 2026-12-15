// Imágenes de la ficha de Google (perfil-google/). Google las recorta en cuadrado: lo importante va siempre en el centro.
// Pantallas reales de cada proyecto. Uso: npm run perfil
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const CHROME = process.env.CHROME_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const OUT = 'perfil-google';
const uri = (f) => `data:image/webp;base64,${fs.readFileSync(`public/media/${f}.webp`).toString('base64')}`;
const font = (f) => `data:font/woff2;base64,${fs.readFileSync(`public/fonts/${f}.woff2`).toString('base64')}`;

const css = `
@font-face{font-family:Bodoni;font-weight:400 900;src:url(${font('bodoni')})}
@font-face{font-family:Bodoni;font-style:italic;font-weight:400 900;src:url(${font('bodoni-italica')})}
@font-face{font-family:Hanken;font-weight:100 900;src:url(${font('hanken')})}
*{margin:0;box-sizing:border-box}
body{width:var(--w);height:var(--h);position:relative;overflow:hidden;color:#FFF5EA;font-family:Hanken;-webkit-font-smoothing:antialiased;
  background:radial-gradient(64% 52% at 50% 40%,var(--luz),transparent 72%),radial-gradient(90% 80% at 50% 30%,#1B2B70,#0A1027 62%,#05060D)}
.alas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.5;mask-image:radial-gradient(75% 70% at 50% 34%,#000 30%,transparent 78%)}
.ventana{position:absolute;border-radius:20px;overflow:hidden;background:#0b0d14;box-shadow:0 0 0 2px rgba(255,255,255,.16),0 50px 110px rgba(0,0,0,.62)}
.barra{height:38px;display:flex;gap:10px;align-items:center;padding:0 18px;background:#171B2B}
.barra i{width:12px;height:12px;border-radius:50%;background:#4B536F}
.barra b{margin:0 auto;font:500 17px Hanken;color:#C9CEE2}
.ventana img{display:block;width:100%}
.movil{position:absolute;border-radius:40px;overflow:hidden;background:#05060D;padding:9px;box-shadow:0 0 0 2px rgba(255,255,255,.3),0 40px 90px rgba(0,0,0,.75)}
.movil img{display:block;width:100%;border-radius:32px}
.pie{position:absolute;left:0;right:0;text-align:center}
.pie h1{font:500 84px/1.04 Bodoni;letter-spacing:-.015em}
.pie p{font:500 33px/1.3 Hanken;margin-top:14px;color:#F2E9DF}
.pie small{display:block;font:500 22px Hanken;margin-top:14px;color:#B9BCCB}`;
const pagina = (w, h, luz, dentro) => `<!doctype html><meta charset="utf-8"><style>:root{--w:${w}px;--h:${h}px;--luz:${luz}}${css}</style><body>${dentro}`;
const alas = `<img class="alas" src="${uri('3d/alas')}">`;
const ventana = (src, dir, x, y, w) => `<div class="ventana" style="left:${x}px;top:${y}px;width:${w}px"><div class="barra"><i></i><i></i><i></i><b>${dir}</b><i style="opacity:0"></i><i style="opacity:0"></i><i style="opacity:0"></i></div><img src="${uri(src)}"></div>`;
const movil = (src, x, y, w) => `<div class="movil" style="left:${x}px;top:${y}px;width:${w}px"><img src="${uri(src)}"></div>`;
const pie = (y, h, p, s = '') => `<div class="pie" style="top:${y}px"><h1>${h}</h1><p>${p}</p>${s && `<small>${s}</small>`}</div>`;

const EJEMPLO = 'Aplicación real con datos de ejemplo';
const proyecto = (luz, web, dir, tel, nombre, frase, nota) => [1200, 1200, luz, alas + ventana(web, dir, 70, 84, 1060) + movil(tel, 846, 330, 262) + pie(930, nombre, frase, nota)];
const piezas = {
  portada: [1920, 1080, 'rgba(217,170,128,.16)', `${alas}<img src="${uri('3d/monogram/00')}" style="position:absolute;left:50%;top:150px;height:440px;transform:translateX(-50%)">
    <div class="pie" style="top:636px"><h1 style="font-size:128px;white-space:nowrap">Ibraguimov <em style="color:#D9AA80;font-weight:400">Studio</em></h1><p style="font-size:38px;margin-top:22px">Páginas web, aplicaciones e<br>inteligencia artificial para negocios</p></div>`],
  'proyecto-dni-growth': proyecto('rgba(160,230,60,.2)', 'growth/auditoria', 'dnigrowth.com', 'growth/movil-inicio', 'DNI Growth', 'Revisa una web y dice qué corregir primero', EJEMPLO),
  'proyecto-dni-gym': proyecto('rgba(255,110,30,.34)', 'gym/explorar', 'dnigym.com', 'gym/movil-entrenar', 'DNI Gym', 'Rutina, comida y progreso en una aplicación', EJEMPLO),
  'proyecto-dni-directos': proyecto('rgba(255,90,40,.34)', 'directos/programacion', 'dnidirectos.com', 'directos/movil', 'DNI Directos', 'Canales que emiten solos las 24 horas', EJEMPLO),
  'proyecto-corredera-gourmet': proyecto('rgba(190,60,70,.34)', 'corredera/tienda', 'correderamadrid.com', 'corredera/movil-inicio', 'Corredera Gourmet', 'Web y tienda de un negocio de Madrid', 'Publicada en correderamadrid.com'),
  'version-movil': [1200, 1200, 'rgba(91,116,232,.4)', alas + movil('gym/movil-nutricion', 96, 168, 318) + movil('corredera/movil-tienda', 786, 168, 318) + movil('growth/movil-inicio', 424, 92, 352) + pie(946, 'Pensadas para el móvil', 'Así se ven mis webs y aplicaciones en un teléfono', 'Con datos de ejemplo')],
  'pedidos-whatsapp': [1200, 1200, 'rgba(60,200,120,.24)', alas + ventana('corredera/pedido', 'correderamadrid.com', 70, 100, 1060) + pie(900, 'Pedidos por WhatsApp', 'El cliente elige y el pedido llega ya escrito', 'Corredera Gourmet, Madrid')],
  'plan-de-mejoras': [1200, 1200, 'rgba(160,230,60,.2)', alas + ventana('growth/mejoras', 'dnigrowth.com', 70, 100, 1060) + pie(900, 'Auditoría SEO', 'Qué corregir, en qué orden y con qué prueba', EJEMPLO)],
};

const solo = process.argv[2];
const b = await chromium.launch({ executablePath: CHROME, headless: true });
for (const [n, [w, h, luz, dentro]] of Object.entries(piezas)) {
  if (solo && !n.includes(solo)) continue;
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(pagina(w, h, luz, dentro), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await sharp(await p.screenshot()).jpeg({ quality: 93, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(`${OUT}/${n}.jpg`);
  await p.close();
}
await b.close();

// Logotipo y retrato
const fondo = (l) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${l}"><defs><radialGradient id="g" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#1B2B70"/><stop offset=".55" stop-color="#0A1027"/><stop offset="1" stop-color="#05060D"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
const jpg = { quality: 92, mozjpeg: true };
if (!solo) {
  const mono = await sharp('public/media/3d/monogram/00.webp').trim().resize({ width: 560 }).toBuffer();
  await sharp(fondo(1000)).composite([{ input: mono, gravity: 'centre' }]).jpeg(jpg).toFile(`${OUT}/logo.jpg`);
  const dody = await sharp('public/media/dody/recorte.webp').resize({ height: 1010 }).toBuffer(), m = await sharp(dody).metadata();
  const ala = await sharp('public/media/3d/alas.webp').resize(1780, 1100, { fit: 'cover' }).extract({ left: 340, top: 0, width: 1100, height: 1100 }).toBuffer();
  await sharp(fondo(1100)).composite([{ input: ala, top: 0, left: 0 }, { input: dody, left: Math.round((1100 - m.width) / 2), top: 90 }]).jpeg(jpg).toFile(`${OUT}/dody.jpg`);
}
console.log('Imágenes de la ficha listas en', OUT);
