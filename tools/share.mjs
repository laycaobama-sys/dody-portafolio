// Genera og.jpg (imagen al compartir el enlace) y el fondo de alas de respaldo. Necesita «npm run dev» en marcha.
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const CHROME = process.env.CHROME_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const b = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const shot = async (w, h, css, scale = 1, only) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await p.goto('http://localhost:5180/', { waitUntil: 'load' });
  await p.addStyleTag({ content: css });
  // Las alas en directo arrancan con el ratón; después se deja el puntero en el centro
  await p.mouse.move(w * 0.4, h * 0.3);
  await p.mouse.move(w * 0.5, h * 0.36, { steps: 8 });
  await p.waitForSelector('.hero__wings.live');
  await p.waitForTimeout(3500);
  const png = only ? await p.locator(only).screenshot() : await p.screenshot();
  await p.close();
  return png;
};
const bare = '.nav,.hero__dody,.hero__name,.hero__copy,.hero__data,.hero__shade,.fab,.cur{display:none!important}';
await sharp(await shot(1200, 630, '.nav__links,.nav .btn,.hero__data,.hero__cta,.nav__btn,.fab,.cur{display:none!important}.hero__copy{width:330px!important;right:44px!important;top:19%!important}.hero__h1{font-size:38px!important}.hero__lead{font-size:21px!important}')).jpeg({ quality: 86, mozjpeg: true }).toFile('public/og.jpg');
await sharp(await shot(1600, 900, bare)).resize(1280).webp({ quality: 58, effort: 6 }).toFile('public/media/3d/alas.webp');
await sharp(await shot(412, 880, bare + '.hero__stage{min-height:480px!important}', 2, '.hero__wings')).resize(480).webp({ quality: 34, effort: 6 }).toFile('public/media/3d/alas-movil.webp');

// Una imagen propia para cada página, con su título y su objeto o su captura
const { pages, trail } = await import('../src/paginas.ts');
const { PROJECTS } = await import('../src/content.ts');
const uri = (f) => `data:image/${f.endsWith('webp') ? 'webp' : 'png'};base64,${fs.readFileSync(f).toString('base64')}`;
const font = (f) => `data:font/woff2;base64,${fs.readFileSync(`public/fonts/${f}.woff2`).toString('base64')}`;
fs.mkdirSync('public/og', { recursive: true });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const g of pages().filter((x) => !x.hidden)) {
  const pro = PROJECTS.find((x) => g.kind === 'caso' && x.id === g.project), up = trail(g).at(-2).name;
  const art = pro ? `<img class="cap" src="${uri(`public/media/${pro.fns[0].img}.webp`)}">` : g.obj ? `<img class="obj" src="${uri(`public/media/3d/${g.obj}/12.webp`)}">` : `<img class="yo" src="${uri('public/media/dody/recorte.webp')}">`;
  await p.setContent(`<meta charset="utf-8"><style>@font-face{font-family:B;src:url(${font('bodoni')});font-weight:400 900}@font-face{font-family:B;font-style:italic;src:url(${font('bodoni-italica')});font-weight:400 900}@font-face{font-family:H;src:url(${font('hanken')});font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;background:url(${uri('public/media/3d/alas.webp')}) 60% 0/cover #05060D;color:#FFF5EA;font-family:H}
body::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#05060D 18%,rgba(5,6,13,.72) 56%,${pro ? pro.tint + 'b0' : 'rgba(5,6,13,.1)'})}
.t{position:absolute;left:68px;top:0;bottom:0;width:${pro ? 440 : 660}px;display:flex;flex-direction:column;justify-content:center}.k{font:600 25px H;color:#D9AA80;margin-bottom:16px}h1{font:400 ${g.h1.length > 58 ? 50 : g.h1.length > 34 ? 60 : 72}px/1.04 B;letter-spacing:-.015em;font-variation-settings:'opsz' 18;text-wrap:balance}
.m{position:absolute;left:68px;bottom:44px;font:500 30px B;font-variation-settings:'opsz' 18}.m em{color:#D9AA80}
.cap{position:absolute;left:560px;top:112px;width:760px;border-radius:14px;box-shadow:0 0 0 1px rgba(255,245,234,.2)}.obj{position:absolute;right:20px;top:75px;width:480px}.yo{position:absolute;right:12px;bottom:0;height:560px}</style>
<div class="t"><div class="k">${up === 'Inicio' ? g.name : up}</div><h1>${g.h1}</h1></div>${art}<div class="m">Ibraguimov <em>Studio</em></div>`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(60);
  await sharp(await p.screenshot()).jpeg({ quality: 80, mozjpeg: true }).toFile(`public/og/${g.path.slice(1).replace(/\//g, '-')}.jpg`);
}
await b.close();
for (const f of ['public/og.jpg', 'public/media/3d/alas.webp', 'public/media/3d/alas-movil.webp']) console.log(f, fs.statSync(f).size);
console.log(fs.readdirSync('public/og').length, 'imágenes para compartir');
