// Graba los reels 3D de la marca (1080×1920 a 60 fotogramas) en pack-instagram/premium, y los anuncios en propuestas/publicidad/material.
// Uso: node tools/reel3d.mjs <reel>                    vídeo entero (sigue por donde iba si se corta)
//      node tools/reel3d.mjs <reel> ver 0 1.5 3 …      momentos sueltos en .tmp/reel3d/<reel>
//      node tools/reel3d.mjs <reel> hoja 1             una foto cada segundo, para revisar
//      node tools/reel3d.mjs <reel> limpio 1 2     momentos sin rótulos, para carruseles e historias
//      node tools/reel3d.mjs <reel> sonido             solo el sonido y el montaje
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

const SALIDA = { cerrado: '01-cerrado', precio: '02-cuanto-cuesta', llamada: '03-la-llamada', mapa: '04-que-te-encuentren', cinco: '05-de-cinco-a-una', ia: '06-las-mismas-preguntas', prueba: '07-la-prueba', 'anuncio-directos': 'DNI Directos', 'anuncio-growth': 'DNI Growth', 'anuncio-studio': 'Ibraguimov Studio' };
const [reel, modo = 'todo', ...args] = process.argv.slice(2);
if (!SALIDA[reel]) { console.error('Reels: ' + Object.keys(SALIDA).join(', ')); process.exit(1); }
const FPS = 60, DIR = `.tmp/reel3d/${reel}`, FR = `${DIR}/fr`, SAL = reel.startsWith('anuncio-') ? 'propuestas/publicidad/material' : 'pack-instagram/premium', N = Number(process.env.MUESTRAS ?? 16);
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
fs.mkdirSync(FR, { recursive: true }); fs.mkdirSync(SAL, { recursive: true });
let datos;
if (modo !== 'sonido') {
  const srv = await createServer({ root: path.resolve('.'), configFile: false, server: { port: Number(process.env.PUERTO ?? 5199), hmr: false, watch: null }, logLevel: 'error' });
  await srv.listen();
  const b = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => { console.error('ERROR', e.message, e.stack?.slice(0, 400)); process.exitCode = 1; });
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels/.test(m.text()) && console.error(m.text().slice(0, 900)));
  await p.goto(`http://localhost:${srv.config.server.port}/tools/reel3d/index.html?e=${reel}${modo === 'limpio' ? `&limpio=1&enc=${process.env.ENC ?? ''}` : ''}`);
  await p.waitForFunction(() => window.lista, null, { timeout: 180000 });
  datos = await p.evaluate(() => window.datos); fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(datos));
  const foto = async (t, f, n = N, q = 0.95) => fs.writeFileSync(f, Buffer.from(await p.evaluate(([x, k, c]) => window.foto(x, k, c), [t, n, q]), 'base64'));
  if (modo === 'limpio') { for (const x of args.map(Number)) await foto(x, `${DIR}/limpio-${x}${process.env.SUF ?? ''}.jpg`, N, 0.97);
  } else if (modo === 'ver' || modo === 'hoja') {
    const ts = modo === 'ver' ? args.map(Number) : Array.from({ length: Math.ceil(datos.dur / Number(args[0] ?? 1)) }, (_, i) => i * Number(args[0] ?? 1)), fs_ = [];
    for (const x of ts) { const s = Date.now(), f = `${DIR}/v-${x.toFixed(2)}.jpg`; await foto(x, f); fs_.push(f); if (modo === 'ver') console.log(x, Date.now() - s, 'ms'); }
    execFileSync('python', ['tools/reel3d/hoja.py', `${DIR}/hoja.jpg`, modo === 'ver' ? '400' : '250', '8', ...fs_]);
  } else {
    const total = Math.round(datos.dur * FPS), ini = Date.now(); let hechos = 0;
    for (let i = 0; i < total; i++) {
      const f = `${FR}/${String(i).padStart(5, '0')}.jpg`; if (fs.existsSync(f)) continue;
      await foto(i / FPS, f + '.t'); fs.renameSync(f + '.t', f); hechos++;
      if (hechos % 200 === 0) console.log(`${reel} ${i + 1}/${total} · ${((Date.now() - ini) / hechos / 1000).toFixed(2)} s por fotograma`);
    }
    await foto(datos.portada, `${SAL}/${SALIDA[reel]}-portada.jpg`, 40, 0.96); console.log('fotogramas listos', total);
  }
  await b.close(); await srv.close();
}
if (modo === 'todo' || modo === 'sonido') { // montaje: imagen, sonido creado aquí y volumen de Instagram
  const out = `${SAL}/${SALIDA[reel]}.mp4`;
  execFileSync('python', [`tools/reel3d/sonido/${reel}.py`, `${DIR}/audio.wav`, `${DIR}/datos.json`], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '60', '-i', `${FR}/%05d.jpg`, '-i', `${DIR}/audio.wav`,
    '-af', 'highpass=f=32,bass=g=-6:f=105,treble=g=4:f=2600,loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-ar', '48000', '-b:a', '256k',
    '-c:v', 'libx264', '-threads', '2', '-rc-lookahead', '20', '-preset', reel.startsWith('anuncio-') ? 'veryfast' : 'medium', '-crf', '17', '-maxrate', '16M', '-bufsize', '24M', '-g', '60',
    '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-movflags', '+faststart', '-shortest', out], { stdio: 'inherit' });
  console.log('vídeo listo', out);
}
