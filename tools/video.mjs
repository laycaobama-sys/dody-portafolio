// Graba el vídeo de presentación: npm run video · Para mirar momentos sueltos: node tools/video.mjs 1.5 5 9
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', FPS = 60, DUR = 28, looks = process.argv.slice(2).map(Number);
const b = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', (e) => console.error(e.message));
await p.goto(pathToFileURL('tools/video/film.html').href);
await p.evaluate(() => window.lista);
const shot = async (t, quality = 94) => { await p.evaluate((x) => window.ver(x), t); return p.screenshot({ type: 'jpeg', quality }); };
if (looks.length) {
  for (const t of looks) fs.writeFileSync(`.tmp/v-${t}.jpg`, await shot(t, 80));
} else {
  const sound = '.tmp/musica.wav', has = fs.existsSync(sound);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...(has ? ['-i', sound, '-c:a', 'aac', '-b:a', '160k', '-shortest'] : []), '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-color_range', 'tv', '-movflags', '+faststart', 'public/video/ibraguimov-studio.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const start = Date.now();
  for (let i = 0; i < FPS * DUR; i++) {
    if (!ff.stdin.write(await shot(i / FPS))) await once(ff.stdin, 'drain');
    if (i % 120 === 0) console.log(`${i}/${FPS * DUR} · ${Math.round((Date.now() - start) / 1000)} s`);
  }
  ff.stdin.end();
  await once(ff, 'close');
  fs.writeFileSync('public/video/ibraguimov-studio.jpg', await shot(3.2, 84));
  console.log(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size', '-of', 'csv=p=0', 'public/video/ibraguimov-studio.mp4']).toString());
}
await b.close();
