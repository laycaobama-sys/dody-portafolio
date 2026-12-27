// Graba los vídeos verticales de Instagram (1080×1920 a 60 fotogramas). Uso: node tools/reels.mjs [nombre,nombre]
// Para mirar momentos sueltos: node tools/reels.mjs proyectos 1.5 5. Las tomas reales de las aplicaciones están en pack-instagram/tomas (no se suben a GitHub)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', FPS = Number(process.env.FPS ?? 60), MANOS = Number(process.env.MANOS ?? 2);
const only = process.argv[2]?.split(','), looks = process.argv.slice(3).map(Number);
const todos = JSON.parse(fs.readFileSync('contenido/instagram.json', 'utf8')).publicaciones.filter((x) => x.reel && !x.premium), list = todos.filter((x) => !only || only.includes(x.reel));
fs.mkdirSync('.tmp', { recursive: true });
fs.mkdirSync('public/ig', { recursive: true });
const lanza = () => chromium.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
// Un navegador por mano: varias páginas en el mismo se estorban
async function abre(reel) {
  const b = await lanza(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => { console.error(reel, e.message); process.exitCode = 1; });
  await p.goto(`${pathToFileURL('tools/instagram/reel.html').href}?r=${reel}`);
  const datos = await p.evaluate(() => window.lista);
  return { ...datos, cierra: () => b.close(), foto: async (t, quality = 93, path) => { await p.evaluate((v) => window.ver(v), t); return p.screenshot({ type: 'jpeg', quality, path }); } };
}
for (const x of list) {
  if (looks.length) { const v = await abre(x.reel); for (const t of looks) await v.foto(t, 80, `.tmp/r-${x.reel}-${t}.jpg`); await v.cierra(); continue; }
  const start = Date.now(), dir = `.tmp/fr-${x.reel}`, wav = `.tmp/${x.reel}.wav`, file = `public/ig/${x.id}.mp4`, orden = todos.indexOf(x);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const manos = await Promise.all(Array.from({ length: MANOS }, () => abre(x.reel))), { dur, cortes, fx } = manos[0], total = Math.round(dur * FPS);
  fs.writeFileSync(`.tmp/${x.reel}.json`, JSON.stringify({ dur, cortes, fx, tono: [0, 3, -2, 5, 1, -4][orden % 6], serie: orden % 3 }));
  execFileSync('python', ['tools/instagram/musica.py', wav, `.tmp/${x.reel}.json`], { stdio: 'inherit' });
  // Cada fotograma depende solo de su segundo, así que se reparten entre varios navegadores
  let n = 0;
  await Promise.all(manos.map(async (m) => { for (let i = n++; i < total; i = n++) await m.foto(i / FPS, 93, `${dir}/${String(i).padStart(5, '0')}.jpg`); }));
  await sharp(await manos[0].foto(x.portada, 100)).jpeg({ quality: 92, mozjpeg: true }).toFile(`public/ig/${x.id}.jpg`);
  await Promise.all(manos.map((m) => m.cierra()));
  const hechos = fs.readdirSync(dir).length;
  if (hechos !== total) throw new Error(`${x.reel}: faltan fotogramas (${hechos} de ${total})`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', `${dir}/%05d.jpg`, '-i', wav, '-af', 'loudnorm=I=-14:TP=-2:LRA=11,alimiter=limit=0.75:level=false', '-c:a', 'aac', '-ar', '48000', '-b:a', '160k', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '9M', '-bufsize', '18M', '-g', String(FPS), '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-color_range', 'tv', '-movflags', '+faststart', '-shortest', file], { stdio: 'inherit' });
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(file, execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size', '-of', 'csv=p=0', file]).toString().trim(), `${Math.round((Date.now() - start) / 1000)} s`);
}
