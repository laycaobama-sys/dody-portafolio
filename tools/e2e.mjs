// Prueba la web compilada en un navegador real. Uso: npm run build && npm run e2e
// En un ordenador con poca memoria, por partes y de una en una: E2E_PARTE=1/4 npm run e2e, 2/4…
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import jsQR from 'jsqr';
import sharp from 'sharp';
import { preview } from 'vite';

const CHROME = process.env.CHROME_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const srv = process.env.E2E_URL ? null : await preview({ logLevel: 'error', preview: { strictPort: false } });
const URL_ = new URL('/', process.env.E2E_URL ?? srv.resolvedUrls.local[0]).href;
const b = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
// Todas las páginas, tal como las anuncia el sitemap, más la tarjeta digital
const PATHS = [...(await (await fetch(`${URL_}sitemap.xml`)).text()).matchAll(/<loc>https:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]), HIDDEN = ['/hola'], ALL = [...PATHS, ...HIDDEN];
const LEGAL = /\/legal\/|datenschutz$|confidentialite$|\/it\/privacy$|privacidade$/, langOf = (path) => /^\/(en|fr|de|it|pt)(?=\/|$)/.exec(path)?.[1] ?? 'es';
// El NIF y la calle, que solo pueden salir en los textos legales
const PRIV = new RegExp(Object.values(JSON.parse(fs.readFileSync('datos-legales.json', 'utf8'))).map((v) => String(v).split(',')[0].replace(/[^\p{L}\d ]/gu, '.')).join('|'));
let ok = 0, turno = 0;
const [PARTE, PARTES] = (process.env.E2E_PARTE ?? '1/1').split('/').map(Number);
const bad = [];
const test = async (name, { path = '', ...opt }, fn) => {
  if (turno++ % PARTES !== PARTE - 1) return;
  const c = await b.newContext({ viewport: { width: 1366, height: 640 }, locale: 'es-ES', permissions: ['clipboard-read', 'clipboard-write'], ...opt });
  const p = await c.newPage(), logs = [];
  p.setDefaultTimeout(9000);
  p.on('pageerror', (e) => logs.push(`error: ${e.message}`));
  p.on('console', (m) => m.type() === 'error' && logs.push(`consola: ${m.text()}`));
  p.on('response', (r) => r.status() >= 400 && logs.push(`${r.status()} ${r.url()}`));
  // Ninguna prueba deja opiniones en la web de verdad: el envío siempre se contesta aquí
  await c.route('**/opiniones/enviar', (r) => { p.sent = r.request().postDataJSON(); return r.fulfill({ json: { ok: true } }); });
  if (srv) await c.route('**/opiniones/lista*', (r) => r.fulfill({ body: '' }));
  await c.addInitScript(() => { window.__open = []; window.open = (u) => { window.__open.push(String(u)); return null; }; });
  try {
    await p.goto(URL_ + path, { waitUntil: 'load' });
    await fn(p, c, logs);
    assert.deepEqual(logs, [], 'la consola debe estar limpia');
    ok++;
    console.log('✔', name);
  } catch (e) {
    bad.push(name);
    console.log('✘', name, '\n   ', String(e.message).split('\n').slice(0, 6).join('\n    '));
  }
  await c.close();
};
const jump = async (p, sel, off = 0) => {
  // «todo» es lo que activa la web antes de cualquier salto, para caer en el sitio exacto
  await p.evaluate(([s, o]) => { document.documentElement.classList.add('todo'); const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY + innerHeight * o, behavior: 'instant' }); }, [sel, off]);
  await p.waitForTimeout(700);
};

for (const [w, h] of [[320, 640], [360, 740], [390, 844], [430, 932], [768, 1024], [1024, 768], [1366, 589], [1440, 900], [1920, 1080]]) {
  const touch = w < 900;
  await test(`${w}×${h}: nada se sale de la pantalla y los botones tienen buen tamaño`, { viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch }, async (p, _, logs) => {
    for (const url of ['', 'servicios', 'servicios/diseno-web', 'portfolio', 'portfolio/dni-gym', 'precios', 'sobre-mi', 'contacto', 'blog', 'blog/directo-24-horas-youtube', 'herramientas/enlace-whatsapp', 'legal/privacidad', 'hola', 'opiniones', 'blog/seo-geo-aeo', 'video', 'sectores/gimnasios-y-entrenadores', 'blog/precios-diseno-web-espana-2026', 'en', 'fr', 'de', 'it', 'pt', 'en/pricing', 'en/work/dni-gym', 'en/reviews', 'de/datenschutz', 'fr/prix-site-web-espagne-2026', 'no-existe'].map((x) => URL_ + x)) {
      if (url.endsWith('no-existe')) { await p.goto(url); logs.length = 0; }
      await p.goto(url, { waitUntil: 'load' });
      await p.addStyleTag({ content: '[data-r],.fab,.avi{transform:none!important;transition:none!important}' });
      const r = await p.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out = [...document.querySelectorAll('h2,h3,p,li,a,button,input,textarea,label')].filter((e) => {
          if (e.closest('.ring,.tabs,.lap,dialog,.sr,.skip,.nav__links,.toast,.hero__last,.tabla,[aria-hidden=true],.faq__a')) return false;
          const q = e.getBoundingClientRect();
          return q.width > 0 && (q.right > vw + 1 || q.left < -1);
        }).map((e) => `${e.tagName}.${e.className} ${e.textContent.trim().slice(0, 30)}`);
        const small = [...document.querySelectorAll('a,button,input:not([type=radio],[type=checkbox]),textarea,.chip')].filter((e) => {
          if (e.closest('.ring,dialog,.skip,.form__legal,.acepto,.prosa,.faq__a,.firma,[aria-hidden=true]') || !e.checkVisibility({ visibilityProperty: true })) return false;
          const q = e.getBoundingClientRect();
          return q.width > 0 && q.height < 39;
        }).map((e) => `${e.className || e.tagName} ${Math.round(e.getBoundingClientRect().height)}px ${e.textContent.trim().slice(0, 24)}`);
        return { over: document.documentElement.scrollWidth - innerWidth, out, small };
      });
      assert.ok(r.over <= 0, `${url} desborda ${r.over}px`);
      assert.deepEqual(r.out, [], url);
      assert.deepEqual(r.small, [], url);
      if (url.endsWith('no-existe')) logs.length = 0;
    }
  });
}

await test('portada: nombre, foto, teléfono, correo y WhatsApp a la vista', {}, async (p) => {
  await p.mouse.move(700, 300);
  await p.mouse.move(760, 280, { steps: 4 });
  await p.waitForTimeout(3200);
  for (const s of ['.hero__last', '.hero__dody', '.hero__data a[href="tel:+34677467134"]', '.hero__data a[href^="mailto:hola@ibraguimovstudio.com"]', '.hero__data a[href^="https://wa.me/34677467134"]', '.hero__cta .btn--cop', '.hero__h1']) {
    const q = await p.locator(s).first().boundingBox();
    assert.ok(q && q.y >= 0 && q.y + Math.min(q.height, 40) <= 640, `${s} no se ve`);
  }
  assert.equal(await p.locator('h1').count(), 1);
  assert.ok(await p.evaluate(() => document.querySelector('.hero__wings').classList.contains('live')), 'las alas 3D no han arrancado');
});

await test('cada función de cada proyecto enseña su panel, con ratón y con teclado', {}, async (p) => {
  for (const id of ['growth', 'gym', 'directos', 'corredera']) {
    await jump(p, `#${id}`, 0.05);
    const tabs = p.locator(`#${id} [role=tab]`), n = await tabs.count();
    assert.equal(n, 6);
    for (let i = 0; i < n; i++) {
      await tabs.nth(i).click();
      const r = await p.evaluate(([q, k]) => {
        const root = document.getElementById(q), shots = [...root.querySelectorAll('.lap__scr img.shot')];
        return { on: shots.map((s) => s.classList.contains('on')), sel: root.querySelectorAll('[role=tab]')[k].getAttribute('aria-selected') };
      }, [id, i]);
      assert.equal(r.sel, 'true');
      assert.deepEqual(r.on, shotsOn(n, i));
    }
    await p.waitForFunction((q) => [...document.querySelectorAll(`#${q} .lap img`)].every((i) => i.complete && i.naturalWidth > 0), id);
    await p.keyboard.press('ArrowDown');
    assert.equal(await tabs.nth(0).getAttribute('aria-selected'), 'true');
  }
});
function shotsOn(n, i) { return Array.from({ length: n }, (_, j) => j === i); }

await test('el recorrido avanza solo y se puede parar', {}, async (p) => {
  await jump(p, '#growth', 0.05);
  await p.mouse.move(5, 5);
  await p.waitForFunction(() => document.querySelectorAll('#growth [role=tab]')[1].getAttribute('aria-selected') === 'true', null, { timeout: 9000 });
  await p.locator('#growth [data-play]').click();
  assert.equal(await p.locator('#growth').evaluate((e) => e.classList.contains('run')), false);
});

await test('el vídeo de DNI Directos se reproduce y salta a cada función', {}, async (p) => {
  await jump(p, '#directos', 0.05);
  await p.waitForFunction(() => { const v = document.querySelector('#directos video'); return v.classList.contains('on') && !v.paused && v.currentTime > 0.2; });
  await p.locator('#tab-directos-miniatura').click();
  await p.waitForTimeout(500);
  const t = await p.evaluate(() => document.querySelector('#directos video').currentTime);
  assert.ok(t >= 10.7 && t < 14.4, `el vídeo está en ${t}`);
});

await test('ampliar un panel: abre, avanza y cierra con Escape', {}, async (p) => {
  await jump(p, '#gym', 0.05);
  await p.locator('#gym [data-zoom]').click();
  assert.ok(await p.locator('[data-big]').evaluate((d) => d.open));
  const a = await p.locator('[data-big-t]').textContent();
  await p.locator('[data-big-d="1"]').click();
  assert.notEqual(await p.locator('[data-big-t]').textContent(), a);
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('[data-big]').evaluate((d) => d.open), false);
});

await test('servicios: el anillo recorre los 7 y cada uno tiene su botón de WhatsApp', {}, async (p) => {
  await jump(p, '#servicios', 0.01);
  for (let i = 2; i <= 7; i++) {
    await p.locator('[data-dir="1"]').click();
    await p.waitForFunction((k) => document.querySelector('[data-count]').textContent === `${k} de 7`, i);
    await p.waitForTimeout(450);
  }
  assert.ok(await p.locator('[data-dir="1"]').isDisabled());
  const href = await p.locator('.srv__i.on a.btn').getAttribute('href');
  assert.match(decodeURIComponent(href), /wa\.me\/34677467134\?text=.*Hostelería y comercio/);
});

await test('formulario: avisa de lo que falta y prepara el WhatsApp y el correo', {}, async (p) => {
  await jump(p, '#contacto');
  await p.locator('.form button[value=wa]').click();
  assert.equal(await p.locator('.form [aria-invalid=true]').count(), 3);
  assert.equal(await p.evaluate(() => document.activeElement.id), 'f-name');
  assert.deepEqual(await p.evaluate(() => window.__open), []);
  await p.locator('.chip', { hasText: 'Quiero una aplicación' }).click();
  await p.fill('#f-name', 'Ana');
  await p.fill('#f-web', 'tunegocio.es');
  await p.fill('#f-msg', 'Quiero más reservas & menos llamadas');
  await p.locator('.form button[value=wa]').click();
  assert.deepEqual(await p.evaluate(() => window.__open), [], 'sin aceptar la privacidad no se envía');
  await p.locator('.form [name=accept]').check();
  await p.locator('.form button[value=wa]').click();
  const [u] = await p.evaluate(() => window.__open), url = new URL(u);
  assert.equal(url.host + url.pathname, 'wa.me/34677467134');
  assert.equal(url.searchParams.get('text'), 'Hola Dody, soy Ana.\nMotivo: Quiero una aplicación\nMi web: https://tunegocio.es\n\nQuiero más reservas & menos llamadas');
  assert.match(await p.locator('#contacto .form__ok').textContent(), /Solo falta que pulses enviar/);
});

await test('copiar el teléfono y el correo, y guardar el contacto', {}, async (p) => {
  await jump(p, '.data', -0.3);
  for (const t of ['+34 677 467 134', 'hola@ibraguimovstudio.com']) {
    await p.locator('[data-copy]').nth(t.includes('@') ? 1 : 0).click();
    assert.equal(await p.evaluate(() => navigator.clipboard.readText()), t);
  }
  const [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-vcard]').click()]);
  assert.equal(d.suggestedFilename(), 'Dody Ibraguimov.vcf');
  assert.match(fs.readFileSync(await d.path(), 'utf8'), /TEL;TYPE=CELL,VOICE:\+34677467134/);
});

await test('la tarjeta de visita se gira al pulsarla', {}, async (p) => {
  await jump(p, '#contacto');
  await p.waitForTimeout(1500);
  const angle = () => p.locator('.bc__in').evaluate((e) => Number(/rotateY\(([-\d.]+)deg/.exec(e.style.transform)[1]));
  const a = await angle();
  await p.locator('.bc__in').click();
  await p.waitForTimeout(1500);
  assert.ok(Math.abs(await angle() - a) > 140);
});

await test('cursor: aparece al mover el ratón y enmarca el botón', {}, async (p) => {
  assert.equal(await p.locator('.mira.on').count(), 0);
  assert.match(await p.evaluate(() => getComputedStyle(document.body).cursor), /flecha/);
  await p.waitForTimeout(2600);
  const q = await p.locator('.hero__cta .btn--cop').boundingBox();
  await p.mouse.move(q.x + 60, q.y + 60);
  await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2, { steps: 5 });
  await p.waitForTimeout(900);
  const r = await p.locator('.mira i').evaluateAll((l) => { const b = l.map((e) => e.getBoundingClientRect()); return { w: Math.max(...b.map((c) => c.right)) - Math.min(...b.map((c) => c.left)), h: Math.max(...b.map((c) => c.bottom)) - Math.min(...b.map((c) => c.top)), y: Math.min(...b.map((c) => c.top)) }; });
  assert.ok(Math.abs(r.w - q.width) < 22 && Math.abs(r.h - q.height) < 22 && Math.abs(r.y - q.y) < 12, `marco de ${r.w}×${r.h} y botón de ${q.width}×${q.height}`);
});

await test('móvil: hay movimiento, la barra fija aparece al bajar y lleva al formulario', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, async (p) => {
  await p.waitForTimeout(2500);
  assert.ok(await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length) >= 4, 'la portada debe moverse sola');
  assert.equal(await p.locator('.barra .btn').isVisible(), false);
  await p.touchscreen.tap(195, 300);
  await p.waitForFunction(() => document.querySelector('.hero__wings').classList.contains('live'), null, { timeout: 15000 });
  await jump(p, '#growth', 0.05);
  await p.waitForTimeout(700);
  assert.ok(await p.locator('.barra .btn').isVisible());
  assert.match(await p.locator('.barra .fab').getAttribute('href'), /^https:\/\/wa\.me\/34677467134/);
  await p.locator('.barra .btn').tap();
  await p.waitForTimeout(1800);
  assert.ok(Math.abs(await p.locator('#contacto').evaluate((e) => e.getBoundingClientRect().top)) < 160);
});

await test('idiomas: el selector lleva a la misma página y el aviso propone el idioma del navegador', { path: 'en/pricing', locale: 'de-DE' }, async (p) => {
  assert.equal(await p.locator('html').getAttribute('lang'), 'en');
  assert.equal(await p.locator('.avi').count(), 0, 'no hay versión alemana de esta página');
  await p.goto(`${URL_}en`);
  assert.equal(await p.locator('.avi a').getAttribute('href'), '/de');
  await p.locator('.avi button').click();
  assert.equal(await p.locator('.avi').count(), 0);
  await p.goto(`${URL_}en/pricing`);
  await p.locator('.nav .idi summary').click();
  await p.locator('.nav .idi a[hreflang=es]').click();
  await p.waitForURL('**/precios');
});

const review = async (p, box) => {
  await p.locator(`${box} [type=submit]`).click();
  assert.equal(p.sent, undefined, 'vacía no se envía');
  assert.deepEqual(await p.locator(`${box} .form__err, ${box} [id^=oe-]`).evaluateAll((l) => l.filter((e) => !e.textContent).map((e) => e.id)), ['oe-negocio'], 'cada campo obligatorio explica qué falta');
  await p.locator(`${box} [name=nota][value="4"]`).focus();
  await p.keyboard.press('Space');
  for (const [k, v] of [['nombre', 'Ana'], ['correo', 'ana@ejemplo.es'], ['texto', 'La web quedó lista a tiempo y se ve muy bien.']]) await p.fill(`${box} [name=${k}]`, v);
  await p.locator(`${box} [type=submit]`).click();
  assert.equal(p.sent, undefined, 'sin permiso no se envía');
  await p.locator(`${box} [name=acepto]`).check();
  await p.locator(`${box} [type=submit]`).click();
  await p.waitForFunction((q) => /Gracias|Thank you/.test(document.querySelector(`${q} .form__ok`).textContent), box);
  assert.deepEqual([p.sent.nota, p.sent.nombre, p.sent.correo, p.sent.acepto, p.sent.web], [4, 'Ana', 'ana@ejemplo.es', true, '']);
};
await test('opiniones en la portada: se escribe una sin salir de la página', {}, async (p) => {
  await p.mouse.wheel(0, 300);
  await jump(p, '#opiniones');
  await p.locator('[data-opi-abre]').click();
  await review(p, '[data-opi-d]');
  await p.keyboard.press('Escape');
  assert.ok(!await p.locator('[data-opi-d]').isVisible());
});
await test('opiniones: el enlace que se envía a un cliente abre el formulario listo', { path: 'opiniones#escribir', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, (p) => review(p, '#escribir'));
await test('review page in English', { path: 'en/reviews' }, async (p) => { await review(p, '#escribir'); assert.equal(p.sent.idioma, 'en'); });

await test('posicionamiento: SEO, AEO y GEO explicados y con su página', {}, async (p) => {
  await jump(p, '#posicionamiento');
  assert.match(await p.locator('#posicionamiento h2').textContent(), /posicionar tu web en Google y en la IA/);
  assert.deepEqual(await p.locator('.pos__l h3').evaluateAll((l) => l.map((e) => e.firstChild.textContent.trim())), ['SEO', 'AEO', 'GEO']);
  assert.ok(await p.locator('#posicionamiento a[href="/servicios/posicionamiento-seo"]').isVisible());
});

await test('vídeo de presentación: se carga y se reproduce', { path: 'video' }, async (p) => {
  const r = await p.locator('video').first().evaluate(async (v) => { v.muted = true; await v.play(); await new Promise((k) => setTimeout(k, 1500)); return [v.videoWidth, v.videoHeight, Math.round(v.duration), v.currentTime > 0.3]; });
  assert.deepEqual(r, [1920, 1080, 28, true]);
});

await test('menú del móvil: abre, navega y se cierra', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, async (p) => {
  await p.locator('.nav__btn').tap();
  await p.waitForTimeout(400);
  await p.locator('#menu a[href="#contacto"]').tap();
  await p.waitForTimeout(1800);
  assert.equal(await p.locator('.nav__btn').getAttribute('aria-expanded'), 'false');
  const top = await p.locator('#contacto').evaluate((e) => e.getBoundingClientRect().top);
  assert.ok(Math.abs(top) < 120, `contacto queda a ${top}px`);
  assert.equal(await p.locator('.mira i').count(), 0);
});

await test('con «reducir movimiento» todo el contenido se ve', { reducedMotion: 'reduce' }, async (p) => {
  await jump(p, '#servicios');
  for (let i = 1; i <= 7; i++) {
    assert.equal(await p.locator('[data-count]').textContent(), `${i} de 7`);
    assert.ok(await p.locator('.srv__i.on h3').isVisible());
    if (i < 7) { await p.locator('[data-dir="1"]').click(); await p.waitForTimeout(700); }
  }
  await p.locator('#tab-growth-crm').click();
  assert.equal(await p.locator('#tab-growth-crm').getAttribute('aria-selected'), 'true');
});

await test('sin JavaScript se lee todo', { javaScriptEnabled: false }, async (p) => {
  for (const t of ['Aplicaciones que ya están funcionando', 'Lo que puedo hacer por tu empresa', 'Hola, soy Dody.', 'Directos 24 horas']) assert.ok(await p.getByText(t, { exact: true }).first().isVisible(), t);
});

await test('enlaces, textos alternativos y nombres accesibles', {}, async (p) => {
  const r = await p.evaluate(() => ({
    alt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
    name: [...document.querySelectorAll('a,button')].filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim())).map((e) => e.outerHTML.slice(0, 90)),
    ids: [...document.querySelectorAll('[id]')].map((e) => e.id).filter((x, i, a) => a.indexOf(x) !== i),
    hash: [...document.querySelectorAll('a[href^="#"]')].filter((a) => !document.querySelector(a.hash)).map((a) => a.hash),
    blank: [...document.querySelectorAll('a[target=_blank]')].filter((a) => !a.rel.includes('noopener')).length,
    wa: [...document.querySelectorAll('a[href*="wa.me"]')].filter((a) => !a.href.startsWith('https://wa.me/34677467134?text=')).length,
    apps: [...document.querySelectorAll('.pro__go .btn')].map((a) => a.href),
  }));
  assert.deepEqual({ ...r, apps: 0 }, { alt: 0, name: [], ids: [], hash: [], blank: 0, wa: 0, apps: 0 });
  assert.deepEqual(r.apps, ['https://dnigrowth.com/', 'https://dnigym.com/', 'https://dnidirectos.com/', 'https://correderamadrid.com/']);
});

await test('todas las páginas: un título, descripción, dirección y datos para buscadores propios', {}, async () => {
  const seen = { t: new Map(), d: new Map() }, bad = [], alts = new Map();
  assert.ok(PATHS.length >= 33, `solo hay ${PATHS.length} páginas en el sitemap`);
  for (const path of ALL) {
    const r = await fetch(URL_ + path.slice(1)), h = await r.text(), no = (m) => bad.push(`${path}: ${m}`);
    const one = (re) => re.exec(h)?.[1]?.replace(/&amp;/g, '&') ?? '';
    const t = one(/<title>(.*?)<\/title>/), d = one(/name="description" content="(.*?)"/), text = h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
    if (r.status !== 200) no(r.status);
    const l = langOf(path), here = `https://ibraguimovstudio.com${path}`;
    if (!h.includes(`<html lang="${l}">`)) no('idioma equivocado');
    if ((h.match(/<h1[ >]/g) ?? []).length !== 1) no('debe tener un solo h1');
    if (!t || t.length > 60) no(`título de ${t.length}`);
    if (d.length < 70 || d.length > 155) no(`descripción de ${d.length}`);
    for (const [m, v] of [[seen.t, `${l} ${t}`], [seen.d, d]]) { if (m.has(v)) no(`repite texto de ${m.get(v)}`); m.set(v, path); }
    const open = !HIDDEN.includes(path), alt = [...h.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
    if (open && one(/rel="canonical" href="(.*?)"/) !== here) no('dirección canónica');
    if (alt.length && !alt.some(([k, u]) => k === l && u === here)) no('no se nombra entre sus idiomas');
    alts.set(here, alt);
    if (!open ? !/content="noindex"/.test(h) : /noindex/.test(h + (r.headers.get('x-robots-tag') ?? ''))) no('permiso para buscadores');
    const ld = JSON.parse(one(/application\/ld\+json">(.*?)<\/script>/)), ids = new Set(ld['@graph'].map((x) => x['@id']));
    if (ids.size !== ld['@graph'].length) no('datos estructurados repetidos');
    if (PRIV.test(LEGAL.test(path) ? JSON.stringify(ld) + d + t : h)) no('el NIF o la calle solo pueden estar en el texto legal');
    if (/resto\s?panel|@gmail|workers\.dev|undefined|\{\{|lorem/i.test(h)) no('texto que no debe aparecer');
    if (!['/legal/aviso-legal', { es: '/legal/privacidad', en: '/en/legal/privacy', fr: '/fr/confidentialite', de: '/de/datenschutz', it: '/it/privacy', pt: '/pt/privacidade' }[l]].every((x) => h.includes(`href="${x}"`))) no('faltan enlaces legales');
    if (text.length < 900) no('poco texto');
    for (const [, f] of h.matchAll(/property="og:image" content="https:\/\/[^/]+(\/[^"]+)"/g)) if ((await fetch(URL_ + f.slice(1), { method: 'HEAD' })).status !== 200) no(`imagen para compartir ${f}`);
  }
  // Si una página dice que otra es su traducción, la otra tiene que decir lo mismo
  for (const [u, list] of alts) for (const [, v] of list) if (!alts.get(v)?.some(([, w]) => w === u)) bad.push(`${u} y ${v} no se nombran entre sí`);
  assert.deepEqual(bad, []);
});

await test('ningún enlace ni imagen de la web está roto', {}, async () => {
  const done = new Map(), bad = [];
  for (const path of ALL) {
    const h = await (await fetch(URL_ + path.slice(1))).text();
    const all = [...h.matchAll(/(?:href|src|data-src)="(\/[^"]*)"/g)].map((m) => m[1]), set = [...h.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(' ')[0]));
    for (const l of new Set([...all, ...set])) {
      const [u, hash] = l.split('#');
      if (!done.has(u)) { const r = await fetch(URL_ + u.slice(1), { redirect: 'manual' }); done.set(u, { s: r.status, h: hash ? await r.text() : '' }); }
      if (done.get(u).s !== 200) bad.push(`${path} → ${l} (${done.get(u).s})`);
    }
    for (const [, id] of h.matchAll(/href="#([^"]+)"/g)) if (!id.startsWith('i-') && !h.includes(`id="${id}"`)) bad.push(`${path} → #${id}`);
  }
  assert.deepEqual(bad, []);
  console.log(`   ${ALL.length} páginas y ${done.size} direcciones comprobadas`);
});

await test('robots, resumen para IA y versiones en texto', {}, async () => {
  const get = async (x) => (await fetch(URL_ + x)).text();
  assert.match(await get('robots.txt'), /GPTBot[\s\S]*Sitemap: https:\/\/ibraguimovstudio\.com\/sitemap\.xml/);
  const l = await get('llms.txt');
  for (const [, u] of l.matchAll(/\(https:\/\/ibraguimovstudio\.com\/([^)]+)\)/g)) { const t = await get(u); assert.ok(t.startsWith('# ') && !/\{\{|<div/.test(t), u); }
  for (const f of ['llms.txt', 'llms-full.txt']) assert.doesNotMatch(await get(f), PRIV);
});

await test('páginas interiores: el objeto 3D, las preguntas y las capturas funcionan', { path: 'servicios/diseno-web' }, async (p) => {
  await p.mouse.move(500, 300);
  await p.mouse.move(800, 300, { steps: 5 });
  await p.waitForSelector('.cab__obj canvas');
  await p.locator('.faq__i summary').first().click();
  await p.waitForTimeout(600);
  assert.ok(await p.locator('.faq__i .faq__a').first().isVisible());
  await p.goto(`${URL_}portfolio/corredera-gourmet`);
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
  await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
});

await test('contacto: el formulario de su página funciona igual que el de la portada', { path: 'contacto' }, async (p) => {
  await jump(p, '#contacto');
  await p.fill('#f-name', 'Ana');
  await p.fill('#f-msg', 'Quiero una carta con QR');
  await p.locator('.form [name=accept]').check();
  await p.locator('.form button[value=wa]').click();
  assert.equal((await p.evaluate(() => window.__open)).length, 1);
});

await test('creador de enlaces de WhatsApp: enlace correcto y QR que se lee', { path: 'herramientas/enlace-whatsapp' }, async (p) => {
  await p.fill('#h-tel', '612 345 678');
  await p.fill('#h-msg', 'Hola, quiero reservar mesa & cenar');
  const want = 'https://wa.me/34612345678?text=Hola%2C%20quiero%20reservar%20mesa%20%26%20cenar';
  await p.waitForFunction((u) => document.querySelector('[data-link]').textContent === u && document.querySelector('[data-qr] svg'), want);
  const [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-do=png]').click()]);
  const { data, info } = await sharp(await d.path()).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.equal(jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data, want);
  await p.fill('#h-tel', '123');
  await p.locator('#h-msg').focus();
  assert.match(await p.locator('#h-err').textContent(), /Revisa el número/);
});

await test('tarjeta digital: WhatsApp a la vista y contacto descargable', { path: 'hola', viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }, async (p) => {
  const q = await p.locator('.hola__b a[href^="https://wa.me/34677467134"]').boundingBox();
  assert.ok(q && q.y + q.height < 740);
  const [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-vcard]').tap()]);
  assert.match(fs.readFileSync(await d.path(), 'utf8'), /EMAIL;TYPE=INTERNET:hola@ibraguimovstudio\.com/);
});

// Solo con el servidor de Cloudflare (E2E_URL): redirecciones, página perdida y contador
if (process.env.E2E_URL) await test('redirecciones permanentes, página perdida y contador protegido', {}, async () => {
  const go = async (u) => { const r = await fetch(URL_ + u, { redirect: 'manual' }); return [r.status, new URL(r.headers.get('location') ?? '/', URL_).pathname]; };
  for (const [a, z] of [['guias', '/blog'], ['rss.xml', '/feed.xml'], ['en/', '/en'], ['privacidad', '/legal/privacidad'], ['privacidad.html', '/legal/privacidad'], ['cookies', '/legal/cookies'], ['servicios/', '/servicios'], ['servicios/diseno-web.html', '/servicios/diseno-web'], ['proyectos/dni-gym', '/portfolio/dni-gym'], ['como-trabajo', '/proceso'], ['opinion', '/opiniones'], ['resenas', '/opiniones'], ['reviews', '/en/reviews']]) assert.deepEqual(await go(a), [301, z], a);
  assert.equal((await go('esto-no-existe'))[0], 404);
  assert.equal((await fetch(`${URL_}e`, { method: 'POST', body: '{}' })).status, 403);
  assert.equal((await fetch(`${URL_}panel/datos`)).status, 401, 'el panel no puede enseñar datos sin clave');
  assert.equal((await fetch(`${URL_}panel/opiniones`)).status, 401, 'las opiniones sin publicar son privadas');
  assert.equal((await fetch(`${URL_}panel/revisar`, { method: 'POST' })).status, 401);
  for (const q of ['', '?copia=1']) assert.equal((await fetch(`${URL_}panel/negocio${q}`)).status, 401, 'los documentos de clientes son privados');
  assert.equal((await fetch(`${URL_}panel/negocio`, { method: 'POST', body: '{}' })).status, 401);
  assert.equal((await fetch(`${URL_}opiniones/enviar`, { method: 'POST', body: '{}' })).status, 403, 'solo se opina desde la web');
  const said = await fetch(`${URL_}opiniones/lista?l=es`);
  assert.equal(said.status, 200);
  assert.doesNotMatch(await said.text(), /@/);
  assert.match((await fetch(`${URL_}panel`)).headers.get('x-robots-tag') ?? '', /noindex/);
  const v = await fetch(`${URL_}video/dni-directos.mp4`, { headers: { Range: 'bytes=0-99' } });
  assert.deepEqual([v.status, (await v.arrayBuffer()).byteLength], [206, 100]);
});

await b.close();
await srv?.close();
console.log(`\n${ok} pruebas correctas, ${bad.length} con fallos`);
process.exit(bad.length ? 1 : 0);
