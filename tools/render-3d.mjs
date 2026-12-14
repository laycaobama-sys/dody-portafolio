// Renderiza con three.js las secuencias 3D (monograma y objetos de servicios) a WebP con transparencia.
// Uso: npm run render:3d [nombre…] [--test]
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), test = args.includes('--test');
const only = args.filter((a) => !a.startsWith('--'));
const CHROME = process.env.CHROME_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
export const SETS = {
  monogram: { w: 760, h: 608, n: 40, from: -0.95, to: 0.95, rx: 0.06, zoom: 10.4, q: 72 },
  ...Object.fromEntries(['web', 'software', 'ia', 'seo', 'video', 'streaming', 'hosteleria'].map((k) => [k, { w: 520, h: 520, n: 24, from: -0.75, to: 0.75, rx: k === 'hosteleria' ? 0.28 : 0.14, zoom: 10.2, q: 76 }])),
};
const srv = await createServer({ root: path.resolve('.'), configFile: false, server: { port: 5199 }, logLevel: 'error' });
await srv.listen();
const b = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
p.on('pageerror', (e) => console.error('pageerror', e.message));
p.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await p.goto('http://localhost:5199/tools/render-3d/index.html');
await p.waitForFunction(() => window.ready, null, { timeout: 90000 });
for (const [name, s] of Object.entries(SETS)) {
  if (only.length && !only.includes(name)) continue;
  const dir = test ? '.tmp/render' : `public/media/3d/${name}`;
  fs.mkdirSync(dir, { recursive: true });
  const frames = test ? [Math.round(s.n * 0.25), Math.round(s.n * 0.5), Math.round(s.n * 0.8)] : [...Array(s.n).keys()];
  const t = Date.now();
  for (const i of frames) {
    const k = i / (s.n - 1);
    const url = await p.evaluate((o) => window.shot(o), { name, w: s.w, h: s.h, rx: s.rx, ry: s.from + (s.to - s.from) * k, zoom: s.zoom });
    await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: s.q, alphaQuality: 80, effort: 5 }).toFile(path.join(dir, test ? `${name}-${i}.webp` : `${String(i).padStart(2, '0')}.webp`));
  }
  console.log(name, frames.length, 'fotogramas', Date.now() - t, 'ms');
}
await b.close();
await srv.close();
