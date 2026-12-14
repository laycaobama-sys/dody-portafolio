// Visitas y contactos de la web. Uso: npm run informe · npm run informe -- 90
import { execFileSync } from 'node:child_process';

const days = Math.min(Math.max(Number.parseInt(process.argv[2] ?? '28', 10) || 28, 1), 730);
const from = new Date(Date.now() - (days - 1) * 864e5).toISOString().slice(0, 10), before = new Date(Date.now() - (2 * days - 1) * 864e5).toISOString().slice(0, 10);
const sql = `SELECT dia, pagina, tipo, origen, n FROM eventos WHERE dia >= '${before}'`;
const raw = execFileSync(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'd1', 'execute', 'ibraguimov-metricas', '--remote', '--yes', '--json', '--command', sql], { encoding: 'utf8', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true', CI: '1' }, stdio: ['ignore', 'pipe', 'ignore'] });
const all = JSON.parse(raw.slice(raw.indexOf('[')))[0].results, now = all.filter((r) => r.dia >= from), old = all.filter((r) => r.dia < from);
const sum = (rows, f) => rows.filter(f).reduce((s, r) => s + r.n, 0);
const group = (rows, key) => Object.entries(rows.reduce((o, r) => ({ ...o, [r[key]]: (o[r[key]] ?? 0) + r.n }), {})).sort((a, b) => b[1] - a[1]);
const table = (title, rows) => { console.log(`\n${title}`); if (!rows.length) console.log('  Sin datos todavía'); for (const [k, n] of rows.slice(0, 12)) console.log(`  ${String(n).padStart(5)}  ${k}`); };
const NAMES = { whatsapp: 'Pulsaron en WhatsApp', telefono: 'Pulsaron en el teléfono', correo: 'Pulsaron en el correo', formulario: 'Prepararon el formulario', agenda: 'Guardaron tu contacto', contacto: 'Llegaron a la sección de contacto', herramienta: 'Usaron el creador de enlaces' };
const view = (r) => r.tipo === 'ver', lead = (r) => ['whatsapp', 'telefono', 'correo', 'formulario'].includes(r.tipo);

console.log(`Ibraguimov Studio · últimos ${days} días (desde ${from}), frente a los ${days} anteriores`);
console.log(`Páginas vistas: ${sum(now, view)} (antes ${sum(old, view)})   Intentos de contacto: ${sum(now, lead)} (antes ${sum(old, lead)})`);
table('Páginas más vistas', group(now.filter(view), 'pagina'));
table('De dónde llegan', group(now.filter((r) => view(r) && r.origen !== 'interno'), 'origen'));
table('Qué hacen', group(now.filter((r) => NAMES[r.tipo]).map((r) => ({ ...r, tipo: NAMES[r.tipo] })), 'tipo'));
table('Páginas que consiguen contactos', group(now.filter(lead), 'pagina'));
const speed = (t) => sum(now, (r) => r.tipo === `carga-${t}`), total = speed('rapida') + speed('media') + speed('lenta');
console.log(total ? `\nVelocidad real: ${Math.round(speed('rapida') / total * 100)} % de las visitas carga en menos de 2,5 segundos` : '\nVelocidad real: sin datos todavía');
console.log('\nSon páginas abiertas, no personas. No cuenta robots ni a quien pide no ser rastreado.');
