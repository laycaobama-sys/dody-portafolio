/** Dibuja los punteros del ratón: una hoja con dos caras, como una pluma vista de canto. Uso: node tools/cursor.mjs */
import sharp from 'sharp';
const tip = '4.5,3.5', right = '27,14.6', notch = '15.6,17', left = '11.6,28.2';
const blade = (a, b, line, glow = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34" width="34" height="34">
<defs><linearGradient id="a" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${a[0]}"/><stop offset="1" stop-color="${a[1]}"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="${b[0]}"/><stop offset="1" stop-color="${b[1]}"/></linearGradient>
<filter id="s" x="-40%" y="-40%" width="190%" height="190%"><feDropShadow dx=".6" dy="1.4" stdDeviation="1.1" flood-color="#000" flood-opacity=".5"/></filter></defs>
${glow}<g filter="url(#s)" stroke-linejoin="round"><path d="M${tip} L${right} L${notch} L${left} Z" fill="${line}" stroke="${line}" stroke-width="3.2"/></g>
<path d="M${tip} L${notch} L${left} Z" fill="url(#a)"/><path d="M${tip} L${right} L${notch} Z" fill="url(#b)"/>
<path d="M${tip} L${notch}" stroke="#fff" stroke-opacity=".55" stroke-width=".5"/></svg>`;
const set = {
  flecha: blade(['#FFFFFF', '#F3E4D3'], ['#E9C4A0', '#B97D50'], '#0A1027'),
  mano: blade(['#F2C79F', '#D9995F'], ['#B97445', '#7C4526'], '#FFF5EA'),
};
for (const [n, svg] of Object.entries(set)) for (const k of [1, 2]) await sharp(Buffer.from(svg), { density: 72 * k * 4 }).resize(34 * k, 34 * k).png({ compressionLevel: 9 }).toFile(`public/media/cursor/${n}${k > 1 ? '-2' : ''}.png`);
