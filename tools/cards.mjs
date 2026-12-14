// Genera las tarjetas de visita: PDF para imprenta (91 × 61 mm, con 3 mm de sangrado) e imágenes para la web.
// Uso: npm run cards
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import sharp from 'sharp';

const CHROME = process.env.CHROME_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const LINK = 'https://ibraguimovstudio.com/hola';
const uri = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const wa = fs.readFileSync('src/icons/whatsapp.svg', 'utf8').replace('<svg ', '<svg fill="currentColor" ');
const qr = await QRCode.toString(LINK, { type: 'svg', errorCorrectionLevel: 'M', margin: 0, color: { dark: '#0C1426', light: '#0000' } });
// Cada servicio con el mismo objeto 3D que tiene en la web
const SERVICES = [['web', 'Páginas web<br>y tiendas'], ['software', 'Aplicaciones<br>a medida'], ['seo', 'Salir en<br>Google'], ['ia', 'Inteligencia<br>artificial'], ['video', 'Vídeo<br>y redes'], ['streaming', 'Directos<br>24 horas']];
const cut = async (id) => `data:image/png;base64,${(await sharp(`public/media/3d/${id}/12.webp`).trim().resize(420, 420, { fit: 'inside' }).png().toBuffer()).toString('base64')}`;
const items = (await Promise.all(SERVICES.map(async ([id, name]) => `<li><i><img src="${await cut(id)}" alt=""></i>${name}</li>`))).join('');

const html = `<!doctype html><html lang="es"><meta charset="utf-8"><style>
@font-face{font-family:Bodoni;font-weight:400 900;src:url(${uri('public/fonts/bodoni.woff2', 'font/woff2')})}
@font-face{font-family:Bodoni;font-style:italic;font-weight:400 900;src:url(${uri('public/fonts/bodoni-italica.woff2', 'font/woff2')})}
@font-face{font-family:Hanken;font-weight:100 900;src:url(${uri('public/fonts/hanken.woff2', 'font/woff2')})}
@page{size:91mm 61mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:Hanken}
section{position:relative;width:91mm;height:61mm;overflow:hidden;break-after:page}
section:last-child{break-after:auto}
svg{display:block}
.d{font-family:Bodoni;font-weight:500;font-variation-settings:'opsz' 11;letter-spacing:-.01em}
/* Frente */
.f{background:#04050B url(${uri('tools/cards/frente-arte.webp', 'image/webp')}) calc(50% + .8mm) -1.6mm/94.3mm auto no-repeat;color:#FFF5EA;text-align:center}
.f .d{position:absolute;left:0;right:0;top:37.2mm;font-size:19pt;line-height:1}
.f em{color:#D9AA80}
.f p{position:absolute;left:0;right:0;top:45.4mm;font-size:8.4pt;font-weight:450;color:#E6DFD8}
.f b{position:absolute;left:0;right:0;top:50.9mm;font-size:8.8pt;font-weight:650;color:#D9AA80}
/* Dorso */
.k{background:#FFF5EA;color:#0C1426}
.l{position:absolute;left:8.4mm;top:7.3mm;width:51.6mm}
.l h1{font-size:14.6pt;line-height:1;white-space:nowrap}
.l p{font-size:7.7pt;font-weight:600;color:#8A5233;margin-top:.9mm}
.l ul{list-style:none;margin-top:2.2mm;display:grid;grid-template-columns:24.6mm 1fr;gap:1mm .8mm}
.l li{display:flex;align-items:center;gap:1.7mm;font-size:7.7pt;line-height:1.14;font-weight:650;white-space:nowrap}
.l i{flex:none;display:grid;place-items:center;width:6.8mm;height:6.8mm;border-radius:1.7mm;background:linear-gradient(150deg,#22336F,#0C1426)}
.l img{width:6mm;height:6mm;object-fit:contain}
.c{position:absolute;left:0;width:62mm;top:43mm;bottom:0;padding:2.3mm 0 0 8.4mm;background:#D9AA80}
.c .d{font-size:13.6pt;font-weight:600;line-height:1;white-space:nowrap}
.c span{display:block;font-size:7.7pt;font-weight:650;line-height:1.1;margin-top:1mm}
.q{position:absolute;left:62mm;right:0;top:0;bottom:0;padding:8mm 3mm 0 0;text-align:center;color:#FFF5EA;background:linear-gradient(160deg,#1F2F6B,#0C1426 70%)}
.q .d{font-size:11.2pt;line-height:1.1}
.q em{color:#D9AA80}
.q .b{width:20.6mm;height:20.6mm;margin:2.7mm auto 1.7mm;background:#fff;border-radius:1.3mm;padding:1.7mm}
.q .b svg{width:100%;height:100%}
.q p{font-size:7.1pt;line-height:1.25;font-weight:550}
.q b{display:flex;align-items:center;justify-content:center;gap:1mm;margin-top:3.6mm;font-size:7.7pt;font-weight:700;white-space:nowrap;color:#D9AA80}
.q b svg{width:3.2mm;height:3.2mm;flex:none}
</style>
<section class="f"><div class="d">Ibraguimov <em>Studio</em></div><p>Webs, aplicaciones y vídeo para empresas</p><b>ibraguimovstudio.com</b></section>
<section class="k">
  <div class="l"><h1 class="d">Dody Ibraguimov</h1><p>Hago que te encuentren y te escriban</p><ul>${items}</ul></div>
  <div class="c"><div class="d">ibraguimovstudio.com</div><span>hola@ibraguimovstudio.com</span></div>
  <div class="q"><div class="d">Mira lo que <br><em>ya funciona</em></div><div class="b" id="qr">${qr}</div><p>Escanéame</p><b>${wa}677 467 134</b></div>
</section></html>`;

fs.mkdirSync('tarjetas', { recursive: true });
fs.mkdirSync('public/media/tarjeta', { recursive: true });
const b = await chromium.launch({ executablePath: CHROME, headless: true });
const p = await b.newPage({ viewport: { width: 700, height: 600 }, deviceScaleFactor: 6 });
await p.setContent(html, { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: 'tarjetas/tarjeta-imprenta.pdf', width: '91mm', height: '61mm', printBackground: true, preferCSSPageSize: true });
const mm = 96 / 25.4;
for (const [sel, name] of [['.f', 'frente'], ['.k', 'dorso']]) {
  const box = await p.locator(sel).boundingBox();
  // Se recorta el sangrado para ver la tarjeta tal como queda cortada: 85 × 55 mm
  const png = await p.screenshot({ clip: { x: box.x + 3 * mm, y: box.y + 3 * mm, width: 85 * mm, height: 55 * mm } });
  await sharp(png).resize(1700).png({ compressionLevel: 9 }).toFile(path.join('tarjetas', `tarjeta-${name}.png`));
  await sharp(png).resize(1004, 650, { fit: 'fill' }).webp({ quality: 84 }).toFile(`public/media/tarjeta/${name}.webp`);
}
await b.close();

// El QR se lee de la imagen final, no del dato con el que se creó
const { data, info } = await sharp('tarjetas/tarjeta-dorso.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const read = jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data;
if (read !== LINK) throw new Error(`El QR no se lee bien: ${read}`);
console.log('Tarjetas listas. El QR abre:', read);
