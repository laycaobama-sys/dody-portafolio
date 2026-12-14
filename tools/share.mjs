// Genera og.jpg (imagen al compartir el enlace) y el fondo de alas de respaldo. Necesita «npm run dev» en marcha.
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const CHROME = process.env.CHROME_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const b = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const shot = async (w, h, css, scale = 1) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await p.goto('http://localhost:5180/', { waitUntil: 'load' });
  await p.addStyleTag({ content: css });
  await p.waitForTimeout(4500);
  const png = await p.screenshot();
  await p.close();
  return png;
};
await sharp(await shot(1200, 630, '.nav__links,.nav .btn,.hero__data,.hero__cta,.nav__btn,.fab{display:none!important}.hero__lead{font-size:28px!important}.hero__copy{width:330px!important;right:44px!important;top:20%!important}')).jpeg({ quality: 86, mozjpeg: true }).toFile('public/og.jpg');
await sharp(await shot(1600, 900, '.nav,.hero__dody,.hero__name,.hero__copy,.hero__data,.hero__shade,.fab{display:none!important}')).resize(1280).webp({ quality: 50 }).toFile('public/media/3d/alas.webp');
await b.close();
console.log('og.jpg', fs.statSync('public/og.jpg').size, 'alas.webp', fs.statSync('public/media/3d/alas.webp').size);
