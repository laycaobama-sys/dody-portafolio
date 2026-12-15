// Crea una clave nueva para el panel privado y tu archivo de acceso. Uso: npm run clave
// La anterior deja de valer en todos los aparatos. La clave solo queda en Cloudflare, cifrada, y en panel-acceso.html (no se sube a GitHub).
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import qr from 'qrcode';

const key = randomBytes(32).toString('base64url'), url = `https://ibraguimovstudio.com/panel#k=${key}`;
const r = spawnSync(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'secret', 'put', 'PANEL_CLAVE'], { input: key, encoding: 'utf8', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true', CI: '1' } });
if (r.status !== 0) { console.error('Cloudflare no ha guardado la clave. No se ha cambiado nada.\n', (r.stderr || r.stdout).replaceAll(key, '***').slice(-500)); process.exit(1); }
const code = await qr.toString(url, { type: 'svg', margin: 1, color: { dark: '#0C1426', light: '#FFF5EA' } });
writeFileSync('panel-acceso.html', `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="referrer" content="no-referrer"><title>Acceso a tu panel</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#05060D;color:#FFF5EA;font:17px/1.5 system-ui,sans-serif;text-align:center}main{max-width:440px;padding:32px}h1{font:400 44px/1.1 Georgia,serif;margin:0 0 12px}p{color:#B9BDCC}a{display:block;margin:26px 0;padding:18px;border-radius:99px;background:#D9AA80;color:#130C08;font-weight:650;text-decoration:none}svg{width:230px;border-radius:18px}</style>
<main><h1>Tu panel</h1><p>Pulsa el botón para entrar desde este ordenador.</p><a href="${url}">Abrir mi panel</a><p>Para el móvil, apunta con la cámara:</p>${code}<p>Este archivo es tu llave: no lo compartas con nadie. Si lo pierdes, se crea otra con <b>npm run clave</b>.</p></main></html>`);
console.log('Clave nueva guardada. Tu acceso está en panel-acceso.html');
