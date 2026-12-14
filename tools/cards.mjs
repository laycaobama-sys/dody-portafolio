// Genera las tarjetas de visita: PDF para imprenta (91 × 61 mm, con 3 mm de sangrado) e imágenes para la web.
// Uso: npm run cards
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import sharp from 'sharp';

const CHROME = process.env.CHROME_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const LINK = `https://wa.me/34677467134?text=${encodeURIComponent('Hola Dody, mira mi web: ')}`;
const uri = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const lucide = (n) => fs.readFileSync(`node_modules/lucide-static/icons/${n}.svg`, 'utf8').replace(/<!--.*?-->/s, '').replace(/stroke-width="2"/, 'stroke-width="1.9"');
const wa = fs.readFileSync('src/icons/whatsapp.svg', 'utf8').replace('<svg ', '<svg fill="currentColor" ');
const qr = await QRCode.toString(LINK, { type: 'svg', errorCorrectionLevel: 'M', margin: 0, color: { dark: '#0C1426', light: '#0000' } });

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
.f{background:#04050B url(${uri('tools/cards/frente-arte.webp', 'image/webp')}) calc(50% + .8mm) 0/94.3mm auto no-repeat;color:#FFF5EA;text-align:center}
.f .d{position:absolute;left:0;right:0;top:39.4mm;font-size:19.5pt;line-height:1}
.f em{color:#D9AA80}
.f p{position:absolute;left:0;right:0;top:48.8mm;font-size:8.6pt;font-weight:450;color:#E6DFD8}
/* Dorso */
.k{background:#0C1426;color:#FFF5EA}
.l{position:absolute;left:0;top:0;width:61mm;height:48mm;background:#FFF5EA;color:#0C1426;padding:7.4mm 0 0 9mm}
.l h1{font-size:16.6pt;line-height:1;white-space:nowrap}
.l .r{font-size:8.2pt;font-weight:600;color:#8A5233;margin-top:1.1mm}
.l ul{list-style:none;margin-top:2.1mm;padding-top:2mm;width:46mm;border-top:.22mm solid #C08F6C;display:grid;gap:1.25mm}
.l li{font-size:7.1pt;line-height:1.22;color:#3D4356}
.l b{display:block;font-size:8.4pt;font-weight:650;color:#0C1426;line-height:1.2}
.q{position:absolute;left:61mm;right:3mm;top:0;height:48mm;text-align:center;padding-top:7.9mm}
.q .d{font-size:12.4pt;line-height:1.06}
.q em{color:#D9AA80}
.q .b{width:19.6mm;height:19.6mm;margin:2mm auto 1.8mm;background:#fff;border-radius:1.2mm;padding:1.75mm}
.q .b svg{width:100%;height:100%}
.q p{font-size:7pt;line-height:1.28;font-weight:500}
.c{position:absolute;left:9mm;right:8mm;top:48mm;height:10mm;display:flex;align-items:center;justify-content:space-between;font-size:7.9pt;font-weight:600}
.c span{display:flex;align-items:center;gap:1.5mm;white-space:nowrap}
.c svg{width:3.3mm;height:3.3mm;color:#D9AA80}
</style>
<section class="f"><div class="d">Ibraguimov <em>Studio</em></div><p>Webs, aplicaciones y vídeo para empresas</p></section>
<section class="k">
  <div class="l"><h1 class="d">Dody Ibraguimov</h1><p class="r">Fundador de Ibraguimov Studio</p>
    <ul><li><b>Webs y aplicaciones</b>Con WhatsApp, reservas y tienda.</li><li><b>Visibilidad en Google</b>Para que te encuentren en tu zona.</li><li><b>Vídeo y directos 24/7</b>Contenido para tus redes y tu canal.</li></ul></div>
  <div class="q"><div class="d">Envíame <br><em>tu web.</em></div><div class="b" id="qr">${qr}</div><p>Te diré qué<br>mejoraría primero.</p></div>
  <div class="c"><span>${lucide('phone')}${wa}+34 677 467 134</span><span>${lucide('mail')}ibraguimova19@gmail.com</span></div>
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
