// Prepara las pantallas reales de los anuncios: recorta trozos de las grabaciones públicas de cada panel (cuentas de demostración, datos de ejemplo).
// Uso: node tools/reel3d/material.mjs [directos|growth|studio]   → propuestas/publicidad/material/
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

const SAL = 'propuestas/publicidad/material', DEMO = '.tmp/reel3d/demo';
const WEB = { directos: 'https://dnidirectos.com/demo/', growth: 'https://dnigrowth.com/demo/' };
// [nombre, vídeo, desde, hasta (o null si es una sola imagen), recorte x y ancho alto, ancho final]
const TROZOS = {
  directos: [
    ['d-biblio', 'gratis-movil', 3.6, 6.4, [0, 0, 584, 1266], 870], ['d-lista', 'pro-movil', 7.1, 9.4, [0, 0, 584, 1266], 870], ['d-destino', 'gratis-movil', 10.9, 13.3, [0, 0, 584, 1266], 870],
    ['d-emision', 'gratis-movil', 7.3, null, [0, 0, 584, 1266], 870], ['d-canal', 'gratis-movil', 12.9, null, [53, 528, 478, 250], 956],
    ['d-lluvia', 'gratis-movil', 5, null, [55, 595, 476, 266], 952], ['d-cafe', 'gratis-movil', 6.2, null, [55, 534, 476, 266], 952], ['d-grafica', 'creador-movil', 5, null, [28, 612, 528, 282], 1056],
    ['d-horario', 'creador-movil', 7.4, null, [23, 873, 539, 232], 1078], ['d-dias', 'creador-movil', 9.8, null, [53, 297, 478, 822], 956],
    ['d-playlist', 'pro-ordenador', 6.6, 10.4, [330, 120, 1100, 780], 1100], ['d-mini', 'creador-ordenador', 11.2, 14.6, [62, 76, 1316, 752], 1200],
  ],
  growth: [
    ['g-nota', 'free', 7.3, 11.4, [398, 198, 976, 336], 976], ['g-fallos', 'free', 17.6, null, [398, 0, 976, 900], 976], ['g-plan', 'free', 21.9, 24.2, [398, 0, 976, 900], 976], ['g-asesor', 'free', 31.4, null, [768, 0, 580, 900], 928],
    ['g-articulo', 'starter', 17.7, 19.9, [398, 0, 976, 900], 976],
    ['g-img', 'growth', 11.7, null, [398, 540, 976, 360], 976], ['g-crm', 'growth', 32.4, null, [398, 0, 976, 900], 976], ['g-canales', 'growth', 27, null, [398, 180, 976, 710], 976],
    ['g-busca', 'free', 5, null, [398, 0, 976, 900], 976], ['g-reglas', 'growth', 14, null, [398, 0, 976, 900], 976], ['g-imagenes', 'growth', 11.7, null, [398, 0, 976, 900], 976], ['g-paginas', 'starter', 24, null, [398, 0, 976, 900], 976],
  ],
  studio: [],
};
const cual = process.argv[2] ?? 'directos'; mkdirSync(SAL, { recursive: true }); mkdirSync(DEMO, { recursive: true });
for (const [n, video, a, b, [x, y, w, h], ancho] of TROZOS[cual]) {
  const f = `${DEMO}/${cual}-${video}.mp4`;
  if (!existsSync(f)) writeFileSync(f, Buffer.from(await (await fetch(`${WEB[cual]}${video}.mp4`)).arrayBuffer()));
  const vf = `crop=${w}:${h}:${x}:${y},scale=${ancho}:-2:flags=lanczos,unsharp=5:5:0.6`;
  if (b == null) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(a), '-i', f, '-frames:v', '1', '-vf', vf, '-q:v', '2', `${SAL}/${n}.jpg`]); console.log(n, 'imagen'); continue; }
  const d = `${SAL}/f-${n}`; rmSync(d, { recursive: true, force: true }); mkdirSync(d);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(a), '-to', String(b), '-i', f, '-vf', `${vf},fps=30`, '-q:v', '3', `${d}/%04d.jpg`]); console.log(n, Math.round((b - a) * 30), 'fotogramas');
}
// Logotipos originales de otras marcas, en vector, solo para nombrar los servicios con los que se conecta cada aplicación. No se guardan en el repositorio.
mkdirSync(`${SAL}/iconos`, { recursive: true });
for (const n of ['logos/youtube-icon', 'logos/twitch', 'simple-icons/kick', 'logos/facebook', 'logos/tiktok-icon', 'logos/google-icon', 'logos/google-ads', 'logos/whatsapp-icon', 'logos/openai-icon', 'skill-icons/instagram', 'lucide/mail', 'logos/claude-icon', 'logos/google-gemini-icon', 'logos/perplexity-icon', 'logos/google-maps']) { const f = `${SAL}/iconos/${n.replace('/', '_')}.svg`; if (!existsSync(f)) writeFileSync(f, await (await fetch(`https://api.iconify.design/${n}.svg`)).text()); }
for (const [n, u] of [['dni-directos', 'https://dnidirectos.com/favicon.svg'], ['dni-growth', 'https://dnigrowth.com/favicon.svg'], ['dni-gym', 'https://dnigym.com/icon.svg']]) { const f = `${SAL}/iconos/${n}.svg`; if (!existsSync(f)) writeFileSync(f, await (await fetch(u)).text()); }
