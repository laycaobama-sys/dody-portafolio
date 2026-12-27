// Carruseles (1080×1350) e historias (1080×1920) a juego con los reels 3D. Uso: node tools/premium.mjs [parte del nombre]
// Los fondos salen de los reels («node tools/reel3d.mjs <reel> limpio …») y de pack-instagram/premium/material. El resultado queda en pack-instagram/premium
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const SAL = 'pack-instagram/premium', solo = process.argv[2], CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const R = (r, t) => `.tmp/reel3d/${r}/limpio-${t}.jpg`, M = (n) => `${SAL}/material/${n}.jpg`;
/* t: título (<em> en cursiva) · p: texto · l: lista (ok/no/n) · f: fondo · y: encuadre vertical en % · z: zoom · v: dónde va el texto (arriba, abajo) · c: fondo claro · b: fondo desenfocado · k: palabra del botón */
const LAMINAS = {
  '08-tu-restaurante': [
    { f: M('restaurante'), y: 42, v: 'abajo', t: 'Lo que tu web debería hacer <em>por tu restaurante</em>', p: 'Cinco cosas. Cuenta cuántas hace la tuya.' },
    { f: M('mesa'), y: 100, v: 'arriba', n: 1, t: 'La carta, <em>al día</em>', p: 'Cambias tú un plato o un precio, y el QR de la mesa sigue siendo el mismo.' },
    { f: R('llamada', 17.4), y: 0, v: 'arriba', c: 1, n: 2, t: 'Reservar <em>sin llamar</em>', p: 'Día, hora y cuántos vienen. Te llega ya escrito.' },
    { f: M('calle1'), y: 60, v: 'arriba', n: 3, t: 'Decir si <em>estás abierto</em>', p: 'El horario, los festivos y cómo llegar, a la vista.' },
    { f: R('llamada', 24.6), y: 22, v: 'arriba', n: 4, t: 'Recoger <em>los encargos</em>', p: 'Cada pedido entra ordenado, sin notas sueltas.' },
    { f: M('cocina'), y: 40, v: 'abajo', n: 5, t: 'Dejarte <em>cocinar</em>', p: 'Lo de siempre lo contesta la web. Tú sigues a lo tuyo.' },
    { cierre: 1, t: '¿Cuántas hace <em>la tuya?</em>', p: 'Te enseño cómo quedaría en tu local.', k: 'RESERVAS' },
  ],
  '09-tus-citas': [
    { f: R('cinco', '2.6c'), y: 18, v: 'arriba', c: 1, t: '¿Dónde apuntas <em>las citas?</em>', p: 'Para peluquerías, clínicas, talleres y academias.' },
    { f: R('cinco', 15), y: 70, b: 1, c: 1, t: 'Señales de que <em>ya no te cabe</em>', l: ['Miras en tres sitios para dar una hora', 'Has citado a dos personas a la vez', 'Preguntas lo que ya te contaron', 'Tu agenda solo la entiendes tú'], m: 'x' },
    { f: R('cinco', '19c'), y: 21, v: 'arriba', c: 1, t: 'Júntalo <em>en un sitio</em>', p: 'Agenda, clientes y cobros en una app con tu nombre.' },
    { f: R('cinco', 31), y: 60, b: 1, c: 1, t: 'Qué puede <em>llevar dentro</em>', l: ['Las citas y los huecos libres', 'La ficha de cada cliente', 'Los cobros de la semana', 'Los avisos para que no se olviden', 'Y nada que no vayas a usar'], m: 'ok' },
    { f: M('cobre'), y: 50, v: 'centro', t: 'Cuándo <em>no</em> te hace falta', p: 'Si ya existe un programa que te funciona, quédate con él. Sale más barato, y te lo diré.' },
    { cierre: 1, t: '¿Qué tarea te quita <em>más tiempo?</em>', p: 'Cuéntamela y te digo si se puede quitar de en medio.', k: 'APP' },
  ],
  '10-antes-de-pagar': [
    { f: R('precio', '2.4c'), y: 0, v: 'arriba', c: 1, t: 'Antes de pagar una web, <em>pregunta esto</em>', p: 'Guárdalo para cuando compares presupuestos.' },
    { papel: 1, c: 1, n: 1, t: '¿Qué incluye <em>y qué no?</em>', p: 'Páginas, textos, fotos, idiomas. Lo que no está escrito, después se discute.' },
    { papel: 1, c: 1, n: 2, t: '¿A nombre de quién va <em>el dominio?</em>', p: 'Es tu dirección en internet. Pide que se contrate a tu nombre.' },
    { papel: 1, c: 1, n: 3, t: '¿Qué se paga <em>cada año?</em>', p: 'El dominio y el alojamiento se renuevan. En España, entre 50 y 500 € al año.', s: 'Precio orientativo de mercado. Fuente: Cronoshare, consultada en diciembre de 2026.' },
    { papel: 1, c: 1, n: 4, t: '¿Quién escribe <em>los textos?</em>', p: 'Si nadie lo dice, seguramente te toque a ti. Mejor saberlo antes.' },
    { papel: 1, c: 1, n: 5, t: '¿Cuándo <em>está lista?</em>', p: 'Pide una fecha por escrito y un enlace para ver cómo va.' },
    { f: R('precio', '31.6c'), y: 14, v: 'arriba', c: 1, t: 'Yo te lo doy <em>por escrito</em>', p: 'Escríbeme «PRECIO» y te digo cuánto costaría la tuya.' },
  ],
  '11-ia-si-y-no': [
    { f: R('ia', '11.3c'), y: 26, v: 'arriba', t: '¿Una IA contestando <em>a tus clientes?</em>', p: 'Qué sí, qué no y quién manda.' },
    { f: R('ia', 11.3), y: 70, b: 1, t: 'Lo que <em>sí</em>', l: ['Decir tu horario y dónde estás', 'Dar los precios que tú has puesto', 'Apuntar una cita o una reserva', 'Contestar de madrugada'], m: 'ok' },
    { f: R('ia', 11.3), y: 70, b: 1, t: 'Lo que <em>no</em>', l: ['Inventarse un precio', 'Prometer una fecha', 'Cerrar un trato sin ti', 'Hacerse pasar por una persona'], m: 'x' },
    { f: R('ia', '28.8c'), y: 0, v: 'arriba', t: 'Si no lo sabe, <em>te avisa</em>', p: 'Pasa la conversación a una persona. Decides tú.' },
    { f: R('ia', 23), y: 8, v: 'arriba', t: 'Empieza por <em>una sola tarea</em>', p: 'Las preguntas que más se repiten. Si recibes dos mensajes al día, no te hace falta.' },
    { cierre: 1, t: '¿Qué te preguntan <em>todos los días?</em>', p: 'Dímelo y te cuento en qué te ahorraría tiempo.', k: 'IA' },
  ],
};
const HISTORIAS = {
  'h1-reservar': { f: R('llamada', 4), t: '¿Tu web deja reservar <em>sin llamar?</em>', h: 'RESERVAS' },
  'h2-precio': { f: R('precio', '7.6h'), c: 1, t: '¿Cuánto crees que cuesta <em>una web?</em>', h: 'PRECIO' },
  'h3-citas': { f: R('cinco', '2.6h'), c: 1, t: '¿Dónde apuntas <em>las citas?</em>', h: 'APP' },
  'h4-google': { f: R('mapa', 25.5), t: 'Búscate en Google. <em>¿Sales?</em>', h: 'MAPA' },
  'h5-preguntas': { f: R('ia', '3.2h'), t: '¿Qué te preguntan <em>todos los días?</em>', h: 'IA' },
  'h6-movil': { f: R('prueba', '10h'), t: 'Abre tu web en el móvil. <em>¿Cuánto tarda?</em>', h: 'PRUEBA' },
};
const b64 = (f, m) => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`, font = (f) => b64(`public/fonts/${f}.woff2`, 'font/woff2'), mono = b64('public/media/3d/monogram/00.webp', 'image/webp');
const CSS = `@font-face{font-family:Bodoni;font-weight:400 900;src:url(${font('bodoni')})}@font-face{font-family:Bodoni;font-style:italic;font-weight:400 900;src:url(${font('bodoni-italica')})}@font-face{font-family:Hanken;font-weight:100 900;src:url(${font('hanken')})}
*{box-sizing:border-box;margin:0}body{--tx:#FFF5EA;--tx2:#E3E0E4;--ac:#F0B48A;--fo:4,6,18;width:1080px;height:var(--h);position:relative;overflow:hidden;background:rgb(var(--fo));color:var(--tx);font-family:Hanken;-webkit-font-smoothing:antialiased}
body.claro{--tx:#141C3A;--tx2:#3F4559;--ac:#A34E22;--fo:244,232,214}body.frio{--fo:240,241,246}
.f{position:absolute;inset:0;background-size:cover}.b{inset:-90px;filter:blur(46px) brightness(.62)}.claro .b{filter:blur(46px) brightness(1.02) saturate(.8);opacity:.5}
.v{position:absolute;inset:0}.arriba .v{background:linear-gradient(to bottom,rgba(var(--fo),.95) 0,rgba(var(--fo),.86) 28%,rgba(var(--fo),.4) 42%,transparent 54%),linear-gradient(to top,rgba(var(--fo),.92) 0,rgba(var(--fo),.8) 9%,transparent 22%)}.abajo .v{background:linear-gradient(to top,rgba(var(--fo),.97) 0,rgba(var(--fo),.9) 38%,rgba(var(--fo),.4) 58%,transparent 74%)}.centro .v{background:rgba(var(--fo),.66)}
.c{position:absolute;left:84px;right:84px;top:92px;bottom:150px;display:flex;flex-direction:column}.abajo .c{justify-content:flex-end;bottom:170px}.centro .c{justify-content:center}
h1{font:400 124px/1.02 Bodoni;font-variation-settings:'opsz' 28;letter-spacing:-.024em;text-wrap:balance}h1 em{font-style:italic;color:var(--ac)}p{font:520 48px/1.32 Hanken;color:var(--tx2);margin-top:28px;text-wrap:pretty;max-width:880px}
.n{font:italic 400 210px/.8 Bodoni;font-variation-settings:'opsz' 40;color:var(--ac)}.num:not(.papel) .c{display:grid;grid-template-columns:auto 1fr;column-gap:44px;align-content:start;align-items:center}.num:not(.papel).abajo .c{align-content:end}.num:not(.papel) p{grid-column:1/3}.papel .n{margin-bottom:40px}
ul{list-style:none;padding:0;margin:auto 0}li{display:grid;grid-template-columns:92px 1fr;align-items:center;font:560 50px/1.24 Hanken;padding:34px 0;border-top:2px solid color-mix(in srgb,var(--tx) 18%,transparent);text-wrap:pretty}li:first-child{border-top:0}li svg{width:54px;height:54px;fill:none;stroke:var(--ac);stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.firma{position:absolute;left:84px;right:84px;bottom:58px;display:flex;align-items:center;justify-content:space-between;font:500 34px/1 Bodoni}.firma em{color:var(--ac)}.firma svg{width:68px;height:30px;fill:none;stroke:var(--ac);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.s{position:absolute;left:84px;right:84px;bottom:128px;font:500 28px/1.36 Hanken;color:var(--tx2);margin:0}
.k{align-self:center;margin-top:44px;padding:34px 60px;border-radius:99px;background:linear-gradient(180deg,#F3B486,#C8713E);box-shadow:inset 0 3px 2px rgba(255,255,255,.55),inset 0 -4px 6px rgba(90,30,0,.35),0 26px 60px rgba(200,110,60,.3);color:#1C0C04;font:700 50px/1 Hanken}
.papel{background:radial-gradient(120% 90% at 30% 10%,#FFFBF3,#F1E2C9 85%)}.papel .c{justify-content:center;left:110px;right:110px}.papel h1{font-size:140px}.papel .n{font-size:260px}
.cierre{background:radial-gradient(90% 60% at 50% 26%,#1B2C74,#060818 78%)}.cierre p{text-wrap:balance}.cierre .c{align-items:center;text-align:center;justify-content:flex-end;bottom:176px}.cierre img{position:absolute;left:50%;top:70px;width:520px;transform:translateX(-50%)}
.h .c{top:345px;left:80px;right:80px;text-align:center}.h h1{font-size:122px}.h .v{background:linear-gradient(to bottom,rgba(var(--fo),.92) 0,rgba(var(--fo),.84) 30%,rgba(var(--fo),.35) 44%,transparent 58%),linear-gradient(to top,rgba(var(--fo),.97) 0,rgba(var(--fo),.94) 26%,rgba(var(--fo),.5) 36%,transparent 46%)}.r{position:absolute;left:80px;right:80px;bottom:300px;text-align:center}.r .k{display:inline-block;margin:0;font-size:56px;padding:38px 70px}.r p{margin:26px auto 0;font-size:42px;color:var(--tx)}.h .firma{top:270px;bottom:auto;justify-content:center;font-size:40px}`;
const IC = { ok: '<svg viewBox="0 0 54 54"><path d="m9 28 13 13 24-28"/></svg>', x: '<svg viewBox="0 0 54 54"><path d="m13 13 28 28M41 13 13 41"/></svg>' };
const firma = (mas) => `<div class="firma"><span>Ibraguimov <em>Studio</em></span>${mas ? '<svg viewBox="0 0 64 30"><path d="M2 15h58M47 3l13 12-13 12"/></svg>' : ''}</div>`;
const b = await chromium.launch({ executablePath: CHROME, headless: true }), p = await b.newPage(); let mal = 0; const hechas = [];
async function dibuja(nombre, l, h, mas, his) {
  let fondo = ''; if (l.f) { const im = await sharp(l.f).resize({ width: 1080 * (l.z ?? 1) }).jpeg({ quality: 95 }).toBuffer(); fondo = `<div class="f${l.b ? ' b' : ''}" style="background-image:url(data:image/jpeg;base64,${im.toString('base64')});background-position:50% ${l.y ?? 50}%"></div>${l.b ? `<div class="f" style="background:rgba(var(--fo),${l.c ? 0.55 : 0.35})"></div>` : '<div class="v"></div>'}`; }
  const cl = [l.c && 'claro', /cinco/.test(l.f ?? '') && 'frio', l.v, l.papel && 'papel', l.n && 'num', l.cierre && 'cierre', his && 'h'].filter(Boolean).join(' ');
  await p.setViewportSize({ width: 1080, height: h });
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>:root{--h:${h}px}${CSS}</style><body class="${cl}">${fondo}${l.cierre ? `<img src="${mono}">` : ''}<div class="c">${l.n ? `<div class="n">${l.n}</div>` : ''}<h1>${l.t}</h1>${l.p ? `<p>${l.p}</p>` : ''}${l.l ? `<ul>${l.l.map((x) => `<li>${IC[l.m]}<span>${x}</span></li>`).join('')}</ul>` : ''}${l.k ? `<div class="k">Escríbeme «${l.k}»</div>` : ''}</div>${l.h ? `<div class="r"><div class="k">Responde «${l.h}»</div><p>${l.h === 'PRUEBA' ? 'y la hago con tu web' : 'y te mando la guía por mensaje'}</p></div>` : ''}${l.s ? `<p class="s">${l.s}</p>` : ''}${firma(mas)}`, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const fuera = await p.evaluate((H) => [...document.querySelectorAll('h1,p,li,.k')].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return q.left < 60 || q.right > 1020 || q.top < 50 || q.bottom > H - 104; }).map((e) => e.textContent.slice(0, 40)), h);
  if (fuera.length) { mal++; console.error('✘', nombre, fuera[0]); }
  await sharp(await p.screenshot()).jpeg({ quality: 93, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(`${SAL}/${nombre}.jpg`); hechas.push(`${SAL}/${nombre}.jpg`);
}
for (const [id, ls] of Object.entries(LAMINAS)) if (!solo || id.includes(solo)) { fs.mkdirSync(`${SAL}/${id}`, { recursive: true }); for (const [i, l] of ls.entries()) await dibuja(`${id}/${i + 1}`, l, 1350, i < ls.length - 1); }
for (const [id, l] of Object.entries(HISTORIAS)) if (!solo || id.includes(solo)) { fs.mkdirSync(`${SAL}/historias`, { recursive: true }); await dibuja(`historias/${id}`, l, 1920, false, true); }
await b.close(); fs.writeFileSync('.tmp/premium-hechas.txt', hechas.join('\n')); console.log(mal ? `${mal} con fallos` : `${hechas.length} láminas bien`); process.exitCode = mal ? 1 : 0;
