// Dibuja el pack de Instagram a partir de contenido/instagram.json. Uso: npm run instagram [parte del nombre]
//   public/ig/       lo que se publica: Instagram lo recoge de ahí (https://ibraguimovstudio.com/ig/…)
//   pack-instagram/  la carpeta para ti: foto de perfil, portadas de destacadas, textos y una copia de todo. No se sube a GitHub
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const CHROME = process.env.CHROME_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PLAN = JSON.parse(fs.readFileSync('contenido/instagram.json', 'utf8')), only = process.argv[2];
const uri = (f) => f.startsWith('tomas/') ? `data:image/jpeg;base64,${fs.readFileSync(`pack-instagram/${f}.jpg`).toString('base64')}` : `data:image/webp;base64,${fs.readFileSync(`public/media/${f}.webp`).toString('base64')}`;
const font = (f) => `data:font/woff2;base64,${fs.readFileSync(`public/fonts/${f}.woff2`).toString('base64')}`;
const CSS = `@font-face{font-family:Bodoni;font-weight:400 900;src:url(${font('bodoni')})}@font-face{font-family:Bodoni;font-style:italic;font-weight:400 900;src:url(${font('bodoni-italica')})}@font-face{font-family:Hanken;font-weight:100 900;src:url(${font('hanken')})}${fs.readFileSync('tools/instagram/estilo.css', 'utf8')}`;
// Solo se admite <em> en los títulos; el resto de signos se escriben tal cual
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/&lt;(\/?)em>/g, '<$1em>');
const eur = (n) => `${n.toLocaleString('es-ES', { useGrouping: 'always' })} €`;
const alas = `<img class="alas" src="${uri('3d/alas')}">`;
const firma = (more) => `<div class="firma"><span>Ibraguimov <em>Studio</em></span>${more ? '<svg viewBox="0 0 64 30"><path d="M2 15h58M47 3l13 12-13 12"/></svg>' : ''}</div>`;
const items = (l, c) => `<${c === 'pasos' ? 'ol' : 'ul'} class="${c}">${l.map((x) => `<li>${esc(x)}</li>`).join('')}</${c === 'pasos' ? 'ol' : 'ul'}>`;
const lupa = '<svg viewBox="0 0 46 46"><circle cx="20" cy="20" r="14"/><path d="m31 31 11 11"/></svg>';
const ventana = (src, dir, x, y, w) => `<div class="ventana" style="left:${x}px;top:${y}px;width:${w}px"><div class="barra"><i></i><i></i><i></i><b>${dir}</b><i style="opacity:0"></i><i style="opacity:0"></i><i style="opacity:0"></i></div><img src="${uri(src)}"></div>`;
const movil = (src, x, y, w) => `<div class="movil" style="left:${x}px;top:${y}px;width:${w}px"><img src="${uri(src)}"></div>`;

const DRAW = {
  portada: (l) => `${l.obj ? `<img src="${uri(l.obj)}" style="position:absolute;left:50%;top:96px;width:540px;transform:translateX(-50%)">` : ''}<div class="caja" style="${l.obj ? 'top:640px' : 'justify-content:center'}"><h1 style="font-size:${l.obj ? 122 : 158}px">${esc(l.titulo)}</h1><p style="margin-top:34px">${esc(l.texto)}</p></div>`,
  persona: (l) => `<img src="${uri('dody/recorte')}" style="position:absolute;right:-40px;bottom:0;height:820px"><div style="position:absolute;inset:auto 0 0;height:380px;background:linear-gradient(to top,var(--fondo) 22%,transparent)"></div><div class="caja" style="right:60px"><h1 style="font-size:128px">${esc(l.titulo)}</h1><p style="margin-top:30px;max-width:480px">${esc(l.texto)}</p></div>`,
  lista: (l) => `<div class="caja"><h1 style="font-size:104px">${esc(l.titulo)}</h1>${items(l.lista, 'lista')}</div>`,
  pasos: (l) => `<div class="caja"><h1 style="font-size:104px">${esc(l.titulo)}</h1>${items(l.lista, 'pasos')}</div>`,
  proyectos: (l) => `<div class="caja" style="left:64px;right:64px"><h1 style="font-size:104px;margin-left:20px">${esc(l.titulo)}</h1><div style="display:grid;grid-template-columns:1fr 1fr;gap:44px 32px;margin:auto 0 70px">${[['growth/auditoria', 'DNI Growth', 'Revisa tu web'], ['gym/explorar', 'DNI Gym', 'Entrenar y comer'], ['directos/programacion', 'DNI Directos', 'Canales 24 horas'], ['corredera/tienda', 'Corredera Gourmet', 'Tienda de Madrid']].map(([s, n, t]) => `<div><div class="mini"><img src="${uri(s)}"></div><p style="font-size:42px;font-weight:650;color:var(--tx);margin-top:20px">${n}</p><p style="font-size:34px">${t}</p></div>`).join('')}</div></div>${nota(l)}`,
  // Un solo color, escala propia por fila y los tres valores escritos: se lee sin eje
  precios: (l) => `<div class="caja"><h1 style="font-size:100px">${esc(l.titulo)}</h1><div style="margin:auto 0 130px">${l.filas.map(([n, a, m, z]) => `<div style="padding:34px 0;border-top:2px solid var(--lin)"><div style="display:flex;justify-content:space-between;align-items:baseline"><p style="font-weight:650;color:var(--tx)">${n}</p><b style="font:500 88px/1 Bodoni;font-variation-settings:'opsz' 11;color:var(--ac);font-feature-settings:'lnum'">${eur(m)}</b></div><div style="position:relative;height:14px;border-radius:9px;background:var(--lin);margin:22px 0 16px"><i style="position:absolute;left:${((m - a) / (z - a)) * 100}%;top:-8px;width:30px;height:30px;margin-left:-15px;border-radius:50%;background:var(--ac);border:4px solid var(--fondo)"></i></div><div style="display:flex;justify-content:space-between;font:500 32px Hanken;color:var(--tx2)"><span>${eur(a)}</span><span>${eur(z)}</span></div></div>`).join('')}</div></div>${nota(l)}`,
  cifra: (l) => `<div class="caja" style="justify-content:center"><b style="font:400 330px/.95 Bodoni;font-variation-settings:'opsz' 40;letter-spacing:-.045em;color:var(--ac);white-space:nowrap">${esc(l.cifra)}</b><h1 style="font-size:84px;line-height:1.1;margin-top:36px">${esc(l.titulo)}</h1><p style="margin-top:34px">${esc(l.texto)}</p></div>`,
  sigla: (l) => `<div class="caja"><h1 style="font-size:300px;line-height:.9;color:var(--ac)">${esc(l.titulo)}</h1><p style="font:400 78px/1.1 Bodoni;color:var(--tx);margin-top:34px">${esc(l.texto)}</p><div style="margin:auto 0"><div class="busca">${lupa}<span>${esc(l.busca)}</span></div><p style="margin-top:44px">${esc(l.pie)}</p></div></div>`,
  chat: (l) => `<div class="caja"><h1 style="font-size:112px">${esc(l.titulo)}</h1><div class="chat">${l.chat.map(esc).join('<br>')}</div></div>${nota(l)}`,
  compara: (l) => `<div class="caja"><h1 style="font-size:104px">${esc(l.titulo)}</h1><div class="cols">${l.cols.map(([t, x]) => `<div><h2>${esc(t)}</h2><ul>${x.map((y) => `<li>${esc(y)}</li>`).join('')}</ul></div>`).join('')}</div></div>`,
  pantalla: (l) => `${ventana(l.web, l.dir, 64, 78, 952)}${movil(l.movil, 752, 262, 230)}<div class="caja" style="top:auto;bottom:${l.nota ? 196 : 148}px"><h1 style="font-size:112px;max-width:${l.ancho ?? 900}px">${esc(l.titulo)}</h1><p style="margin-top:24px">${esc(l.texto)}</p></div>${nota(l)}`,
  cierre: (l) => `<img src="${uri('3d/monogram/00')}" style="position:absolute;left:50%;top:84px;width:490px;transform:translateX(-50%)"><div class="caja" style="top:auto;text-align:center;align-items:center;bottom:200px"><h1 style="font-size:128px">${esc(l.titulo)}</h1><p style="margin-top:34px">${esc(l.texto)}</p><span class="cta">${l.dir ?? 'ibraguimovstudio.com'}</span></div>`,
  // Móvil grande con una toma real de la aplicación
  movil: (l) => `<div class="grande"><div style="background-image:url(${uri(l.img)})"></div></div><div class="velo"></div><div class="caja" style="bottom:auto"><h1 style="font-size:108px">${esc(l.titulo)}</h1><p style="margin-top:22px">${esc(l.texto)}</p></div>${nota(l)}`,
  figura: (l) => `<img class="figura" src="${uri(l.img)}"><div class="velo"></div><div class="caja" style="bottom:auto"><h1 style="font-size:124px">${esc(l.titulo)}</h1><p style="margin-top:24px">${esc(l.texto)}</p></div>${nota(l)}`,
  tabla: (l) => `<div class="caja"><h1 style="font-size:132px">${esc(l.titulo)}</h1><div class="tabla">${l.filas.map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div></div>${nota(l)}`,
  historia: (l) => `<img src="${uri(l.obj)}" style="position:absolute;left:50%;top:250px;width:520px;transform:translateX(-50%)"><div style="position:absolute;left:96px;right:96px;top:830px"><h1 style="font-size:160px">${esc(l.titulo)}</h1><ul style="margin-top:44px">${l.lista.map((x) => `<li style="font:500 52px/1.25 Hanken;padding:16px 0">${esc(x)}</li>`).join('')}</ul><p style="margin-top:36px;font-size:40px">${esc(l.pie)}</p></div>`,
  destacada: (l) => `<img src="${uri(l.obj)}" style="position:absolute;left:50%;top:50%;width:660px;transform:translate(-50%,-50%)">`,
  perfil: () => `<img src="${uri('3d/monogram/00')}" style="position:absolute;left:50%;top:50%;width:880px;transform:translate(-50%,-50%)">`,
};
const nota = (l) => (l.nota ? `<p class="nota">${esc(l.nota)}</p>` : '');
const page = (l, h, inside) => `<!doctype html><meta charset="utf-8"><style>:root{--h:${h}px}${CSS}</style><body class="${l.tema ?? 'noche'}">${alas}${inside}`;

const PUB = 'public/ig', PACK = 'pack-instagram';
for (const d of [PUB, PACK]) fs.mkdirSync(d, { recursive: true });
const b = await chromium.launch({ executablePath: CHROME, headless: true }), p = await b.newPage();
let bad = 0;
async function draw(file, html, h = 1350) {
  await p.setViewportSize({ width: 1080, height: h });
  await p.setContent(html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  // Nada puede salirse de la lámina ni pisar la firma
  const out = await p.evaluate((h) => [...document.querySelectorAll('h1,h2,p,li,.busca,.chat,.cta,b')].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return q.width && (q.left < 56 || q.right > 1024 || q.top < (e.matches('h1') && parseFloat(getComputedStyle(e).fontSize) > 200 ? -90 : 20) || q.bottom > h - (e.closest('.firma') ? 30 : 100)); }).map((e) => e.textContent.slice(0, 40)), h);
  const hit = await p.evaluate(() => { const n = document.querySelector('.nota'), c = document.querySelector('.caja'); if (!n || !c) return false; const t = n.getBoundingClientRect().top; return [...c.querySelectorAll('h1,p,li,b,span')].some((e) => e.getBoundingClientRect().bottom > t); });
  if (out.length || hit) { bad++; console.error(`✘ ${file}: ${hit ? 'el texto pisa la nota' : `se sale «${out[0]}»`}`); }
  await sharp(await p.screenshot()).jpeg({ quality: 92, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(file);
}
const want = (id) => !only || id.includes(only);
for (const x of PLAN.publicaciones.filter((y) => !y.premium)) {
  if (!want(x.id) || !x.laminas) continue;
  for (const [i, l] of x.laminas.entries()) await draw(`${PUB}/${x.id}-${i + 1}.jpg`, page(l, 1350, DRAW[l.t](l) + firma(i < x.laminas.length - 1)));
}
for (const x of PLAN.historias) {
  if (!want(x.id)) continue;
  await draw(`${PUB}/${x.id}.jpg`, page(x, 1920, DRAW.historia(x)), 1920);
  await draw(`${PACK}/destacada-${x.destacada.toLowerCase().replace(/ /g, '-').normalize('NFD').replace(/[\u0300-\u036f]/g, '')}.jpg`, page({ ...x, tema: 'noche' }, 1080, DRAW.destacada(x)), 1080);
}
if (want('perfil')) await draw(`${PACK}/foto-de-perfil.jpg`, page({}, 1080, DRAW.perfil()), 1080);
await b.close();
console.log(bad ? `${bad} láminas con fallos` : 'Todas las láminas bien');
process.exitCode = bad ? 1 : 0;
