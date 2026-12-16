// Logotipo de frente, grande y sin fondo, para las facturas y los contratos. Uso: node tools/marca-documentos.mjs
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { createServer } from 'vite';

const CHROME = process.env.CHROME_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const srv = await createServer({ root: '.', configFile: false, server: { port: 5199 }, logLevel: 'error' });
await srv.listen();
const b = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
await p.goto('http://localhost:5199/tools/render-3d/index.html');
await p.waitForFunction(() => window.ready, null, { timeout: 90000 });
const url = await p.evaluate(() => window.shot({ name: 'monogram', w: 1500, h: 1200, rx: 0, ry: 0, zoom: 10.4 }));
const img = await sharp(Buffer.from(url.split(',')[1], 'base64')).trim().resize({ width: 840 }).webp({ quality: 90, alphaQuality: 95, effort: 6 }).toFile('public/media/marca-documentos.webp');
console.log('public/media/marca-documentos.webp', img.width, img.height, img.size);
await b.close();
await srv.close();
