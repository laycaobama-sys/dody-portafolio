// Control mensual: ¿qué dicen los asistentes de IA cuando alguien busca lo que haces?
// Uso: npm run ia → crea la hoja del mes o, si ya está rellena, la resume. No tiene coste: las preguntas se hacen a mano.
import fs from 'node:fs';

const TOOLS = ['ChatGPT', 'Perplexity', 'Gemini', 'Google con IA', 'Copilot', 'Claude', 'Grok'];
const md = fs.readFileSync('seo/GEO-MONITOR.md', 'utf8'), asks = [...md.matchAll(/^(\d+)\. (.+)$/gm)].map((m) => m[2]);
if (asks.length !== 30) throw new Error(`Se esperaban 30 preguntas en seo/GEO-MONITOR.md y hay ${asks.length}`);
const month = process.argv[2] ?? new Date().toISOString().slice(0, 7), file = `seo/ia/${month}.csv`;
if (!/^\d{4}-\d{2}$/.test(month)) throw new Error('El mes se escribe así: 2027-01');
if (!fs.existsSync(file)) {
  const rows = asks.flatMap((q, i) => TOOLS.map((t) => `${i + 1};"${q}";${t};;;`));
  fs.writeFileSync(file, `﻿numero;pregunta;asistente;aparezco (si/no);puesto;a quien recomienda y fuentes\n${rows.join('\n')}\n`);
  console.log(`Creada ${file}. Ábrela con Excel, haz cada pregunta en una conversación nueva y apunta si sales.`);
} else {
  const rows = fs.readFileSync(file, 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/).slice(1).map((l) => l.match(/("([^"]|"")*"|[^;]*)(;|$)/g).map((c) => c.replace(/;$/, '').replace(/^"|"$/g, '')));
  const done = rows.filter((r) => /^s[ií]|^no/i.test(r[3] ?? '')), yes = done.filter((r) => /^s/i.test(r[3]));
  console.log(`${month}: ${done.length} de ${rows.length} respuestas apuntadas. Apareces en ${yes.length}${done.length ? ` (${Math.round(yes.length / done.length * 100)} %)` : ''}.`);
  for (const t of TOOLS) { const d = done.filter((r) => r[2] === t); if (d.length) console.log(`  ${t}: ${d.filter((r) => /^s/i.test(r[3])).length} de ${d.length}`); }
}
// Los asistentes solo pueden citar lo que les deja leer la web
const bots = ['Googlebot/2.1', 'bingbot/2.0', 'GPTBot/1.2', 'OAI-SearchBot/1.0', 'ChatGPT-User/1.0', 'PerplexityBot/1.0', 'ClaudeBot/1.0', 'Claude-User/1.0', 'Applebot/0.1', 'DuckAssistBot/1.2'], bad = [];
for (const b of bots) {
  const r = await fetch('https://ibraguimovstudio.com/', { headers: { 'User-Agent': `Mozilla/5.0 (compatible; ${b})` } }), h = await r.text();
  if (r.status !== 200 || !h.includes('Que te encuentren en Google.') && !/Que<\/span> <span/.test(h) || /noindex/.test(r.headers.get('x-robots-tag') ?? '')) bad.push(`${b} (${r.status})`);
}
console.log(bad.length ? `⚠ No pueden leer la web: ${bad.join(', ')}` : `Los ${bots.length} robots de buscadores y asistentes leen la web completa.`);
