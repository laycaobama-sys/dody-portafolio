// Crea las versiones ligeras de las capturas. Uso: npm run images (solo rehace lo que haya cambiado)
import fs from 'node:fs';
import sharp from 'sharp';

const dir = 'public/media', stale = (a, b) => !fs.existsSync(b) || fs.statSync(b).mtimeMs < fs.statSync(a).mtimeMs;
let n = 0, before = 0, after = 0;
for (const app of ['growth', 'gym', 'directos', 'corredera']) for (const f of fs.readdirSync(`${dir}/${app}`)) {
  if (!f.endsWith('.webp') || /-(720|240)\.webp$/.test(f)) continue;
  const from = `${dir}/${app}/${f}`, { width, height } = await sharp(from).metadata(), w = width > height ? 720 : 240, to = from.replace('.webp', `-${w}.webp`);
  if (stale(from, to)) { await sharp(from).resize(w).sharpen({ sigma: 0.5 }).webp({ quality: w === 720 ? 74 : 78, effort: 6, smartSubsample: true }).toFile(to); n++; }
  before += fs.statSync(from).size;
  after += fs.statSync(to).size;
}
const face = `${dir}/dody/cara-96.webp`, portrait = `${dir}/dody/retrato.webp`;
if (stale(portrait, face)) { const m = await sharp(portrait).metadata(), s = Math.round(m.width * 0.56); await sharp(portrait).extract({ left: Math.round((m.width - s) / 2), top: Math.round(m.height * 0.07), width: s, height: s }).resize(96).webp({ quality: 82 }).toFile(face); n++; }
console.log(`${n} imágenes nuevas. Capturas: ${Math.round(before / 1024)} KB en grande, ${Math.round(after / 1024)} KB en ligero.`);
