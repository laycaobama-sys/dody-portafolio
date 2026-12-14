// Prueba la web compilada en un navegador real. Uso: npm run build && npm run e2e
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const CHROME = process.env.CHROME_PATH ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const srv = process.env.E2E_URL ? null : await preview({ logLevel: 'error' });
const URL_ = new URL('/', process.env.E2E_URL ?? 'http://localhost:4180/').href;
const b = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
let ok = 0;
const bad = [];
const test = async (name, opt, fn) => {
  const c = await b.newContext({ viewport: { width: 1366, height: 640 }, locale: 'es-ES', permissions: ['clipboard-read', 'clipboard-write'], ...opt });
  const p = await c.newPage(), logs = [];
  p.setDefaultTimeout(9000);
  p.on('pageerror', (e) => logs.push(`error: ${e.message}`));
  p.on('console', (m) => m.type() === 'error' && logs.push(`consola: ${m.text()}`));
  p.on('response', (r) => r.status() >= 400 && logs.push(`${r.status()} ${r.url()}`));
  await c.addInitScript(() => { window.__open = []; window.open = (u) => { window.__open.push(String(u)); return null; }; });
  try {
    await p.goto(URL_, { waitUntil: 'load' });
    await fn(p, c);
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
  await p.evaluate(([s, o]) => { const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY + innerHeight * o, behavior: 'instant' }); }, [sel, off]);
  await p.waitForTimeout(700);
};

for (const [w, h] of [[320, 640], [360, 740], [390, 844], [430, 932], [768, 1024], [1024, 768], [1366, 589], [1440, 900], [1920, 1080]]) {
  const touch = w < 900;
  await test(`${w}×${h}: nada se sale de la pantalla y los botones tienen buen tamaño`, { viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch }, async (p) => {
    for (const url of [URL_, `${URL_}privacidad.html`]) {
      await p.goto(url, { waitUntil: 'load' });
      await p.addStyleTag({ content: '[data-r],.fab{transform:none!important;transition:none!important}' });
      const r = await p.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out = [...document.querySelectorAll('h2,h3,p,li,a,button,input,textarea,label')].filter((e) => {
          if (e.closest('.ring,.tabs,.lap,dialog,.sr,.skip,.nav__links,.toast,.hero__last')) return false;
          const q = e.getBoundingClientRect();
          return q.width > 0 && (q.right > vw + 1 || q.left < -1);
        }).map((e) => `${e.tagName}.${e.className} ${e.textContent.trim().slice(0, 30)}`);
        const small = [...document.querySelectorAll('a,button,input:not([type=radio]),textarea,.chip')].filter((e) => {
          if (e.closest('.ring,dialog,.skip,.form__legal,.doc p') || !e.checkVisibility({ visibilityProperty: true })) return false;
          const q = e.getBoundingClientRect();
          return q.width > 0 && q.height < 39;
        }).map((e) => `${e.className || e.tagName} ${Math.round(e.getBoundingClientRect().height)}px ${e.textContent.trim().slice(0, 24)}`);
        return { over: document.documentElement.scrollWidth - innerWidth, out, small };
      });
      assert.ok(r.over <= 0, `desborda ${r.over}px`);
      assert.deepEqual(r.out, []);
      assert.deepEqual(r.small, []);
    }
  });
}

await test('portada: nombre, foto, teléfono, correo y WhatsApp a la vista', {}, async (p) => {
  await p.waitForTimeout(2600);
  for (const s of ['.hero__last', '.hero__dody', '.hero__data a[href="tel:+34677467134"]', '.hero__data a[href^="mailto:ibraguimova19@gmail.com"]', '.hero__data a[href^="https://wa.me/34677467134"]', '.hero__cta .btn--cop']) {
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
  const href = await p.locator('.srv__i.on a').getAttribute('href');
  assert.match(decodeURIComponent(href), /wa\.me\/34677467134\?text=.*Hostelería y comercio/);
});

await test('formulario: avisa de lo que falta y prepara el WhatsApp y el correo', {}, async (p) => {
  await jump(p, '#contacto');
  await p.locator('.form button[value=wa]').click();
  assert.equal(await p.locator('.form [aria-invalid=true]').count(), 2);
  assert.equal(await p.evaluate(() => document.activeElement.id), 'f-name');
  assert.deepEqual(await p.evaluate(() => window.__open), []);
  await p.locator('.chip', { hasText: 'Quiero una aplicación' }).click();
  await p.fill('#f-name', 'Ana');
  await p.fill('#f-web', 'tunegocio.es');
  await p.fill('#f-msg', 'Quiero más reservas & menos llamadas');
  await p.locator('.form button[value=wa]').click();
  const [u] = await p.evaluate(() => window.__open), url = new URL(u);
  assert.equal(url.host + url.pathname, 'wa.me/34677467134');
  assert.equal(url.searchParams.get('text'), 'Hola Dody, soy Ana.\nMotivo: Quiero una aplicación\nMi web: https://tunegocio.es\n\nQuiero más reservas & menos llamadas');
  assert.match(await p.locator('.form__ok').textContent(), /Solo falta que pulses enviar/);
});

await test('copiar el teléfono y el correo, y guardar el contacto', {}, async (p) => {
  await jump(p, '.data', -0.3);
  for (const t of ['+34 677 467 134', 'ibraguimova19@gmail.com']) {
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

await test('cursor: aparece al mover el ratón y toma la forma del botón', {}, async (p) => {
  assert.equal(await p.locator('.cur.on').count(), 0);
  await p.waitForTimeout(2600);
  const q = await p.locator('.hero__cta .btn--cop').boundingBox();
  await p.mouse.move(q.x + 60, q.y + 60);
  await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2, { steps: 5 });
  await p.waitForTimeout(700);
  const r = await p.locator('.cur').boundingBox();
  assert.ok(Math.abs(r.width - q.width) < 16, `cursor ${r.width} y botón ${q.width}`);
});

await test('menú del móvil: abre, navega y se cierra', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, async (p) => {
  await p.locator('.nav__btn').tap();
  await p.waitForTimeout(400);
  await p.locator('#menu a[href="#contacto"]').tap();
  await p.waitForTimeout(1800);
  assert.equal(await p.locator('.nav__btn').getAttribute('aria-expanded'), 'false');
  const top = await p.locator('#contacto').evaluate((e) => e.getBoundingClientRect().top);
  assert.ok(Math.abs(top) < 120, `contacto queda a ${top}px`);
  assert.equal(await p.locator('.cur').count(), 0);
});

await test('con «reducir movimiento» todo el contenido se ve', { reducedMotion: 'reduce' }, async (p) => {
  await jump(p, '#servicios');
  assert.equal(await p.locator('[data-srv]').evaluateAll((l) => l.filter((e) => getComputedStyle(e).visibility === 'visible').length), 7);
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

await b.close();
await srv?.close();
console.log(`\n${ok} pruebas correctas, ${bad.length} con fallos`);
process.exit(bad.length ? 1 : 0);
