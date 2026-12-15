/** Revisión diaria: comprueba que las cinco webs se abren y se pueden leer, y avisa a Bing de lo que ha cambiado. */
import { notify } from './aviso';
import type { Env } from './index';
import { today } from './visita';

export interface Check { que: string; ok: boolean; nota: string }
const AGENT = 'IbraguimovStudio-Revision', HOST = 'ibraguimovstudio.com', KEY = 'b0bad36ab0b850f091c15f5c97fbc362';
const OTHERS: [string, string][] = [['DNI Growth', 'dnigrowth.com'], ['DNI Gym', 'dnigym.com'], ['DNI Directos', 'dnidirectos.com'], ['Corredera Gourmet', 'correderamadrid.com']];

export const blocksAll = (robots: string) => {
  // Solo importa el grupo que vale para todos los robots
  let mine = false, last = '', closed = false;
  for (const raw of robots.split('\n')) {
    const [k = '', v = ''] = raw.replace(/#.*/, '').split(/:(.*)/s).map((s) => s.trim());
    if (/^user-agent$/i.test(k)) { mine = (last === 'ua' && mine) || v === '*'; last = 'ua'; } else if (k) { last = k; if (mine && /^disallow$/i.test(k) && v === '/') closed = true; }
  }
  return closed;
};
export const hiddenPage = (html: string, header: string | null) => /noindex/i.test(header ?? '') || /<meta[^>]+name=["']?robots["']?[^>]*noindex/i.test(html);
export const entries = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => ({ url: m[1]!, date: m[2] ?? '' }));

const ask = async (u: string) => {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(12_000) });
      if (r.ok || i) return r;
    } catch (err) { if (i) throw err; }
    // Un tropiezo suelto no es una avería: se prueba otra vez
    await new Promise((k) => setTimeout(k, 4000));
  }
};
/** Lee solo el principio de una página: la etiqueta para buscadores va en la cabecera y el resto no hace falta. */
async function top(r: Response, max: number): Promise<string> {
  const reader = r.body?.getReader(), dec = new TextDecoder();
  let t = '';
  while (reader && t.length < max && !t.includes('</head>')) { const { done, value } = await reader.read(); if (done) break; t += dec.decode(value, { stream: true }); }
  await reader?.cancel();
  return t;
}
async function site(name: string, host: string): Promise<Check> {
  try {
    const home = await ask(`https://${host}/`), html = await top(home, 60_000), robots = await ask(`https://${host}/robots.txt`);
    const bad = [home.ok ? '' : `la portada responde ${home.status}`, hiddenPage(html, home.headers.get('X-Robots-Tag')) ? 'pide a Google que no la enseñe' : '', robots.ok && blocksAll(await robots.text()) ? 'cierra el paso a los buscadores' : ''].filter(Boolean);
    return { que: name, ok: !bad.length, nota: bad.join(' y ') || 'Se abre y los buscadores pueden leerla' };
  } catch {
    return { que: name, ok: false, nota: 'No responde' };
  }
}

export async function review(env: Env): Promise<Check[]> {
  const own = (path: string, method = 'GET') => env.ASSETS.fetch(new Request(`https://${HOST}${path}`, { method }));
  const list = entries(await (await own('/sitemap.xml')).text()), broken: string[] = [];
  for (let i = 0; i < list.length; i += 10) await Promise.all(list.slice(i, i + 10).map(async ({ url }) => { const p = new URL(url).pathname; if ((await own(p, 'HEAD')).status !== 200) broken.push(p); }));
  const home = await own('/'), robots = await (await own('/robots.txt')).text();
  const out: Check[] = [
    { que: 'Tus páginas', ok: list.length > 0 && !broken.length, nota: broken.length ? `No se abren: ${broken.slice(0, 5).join(', ')}` : `Las ${list.length} páginas del mapa se abren` },
    { que: 'Permiso para buscadores', ok: !blocksAll(robots) && !hiddenPage(await top(home, 90_000), home.headers.get('X-Robots-Tag')) && robots.includes('Sitemap:'), nota: 'Google, Bing y los asistentes de IA pueden leer la web' },
    ...(await Promise.all(OTHERS.map(([n, h]) => site(n, h)))),
  ];
  if (!out[1]!.ok) out[1]!.nota = 'La web cierra el paso a los buscadores';

  // Solo se avisa a Bing de las páginas que han cambiado desde el último aviso
  const rows = (await env.DB.batch([env.DB.prepare('SELECT dia, ok, avisado FROM revisiones ORDER BY dia DESC LIMIT 1').bind()]))[0]?.results?.[0];
  const since = String(rows?.avisado ?? ''), fresh = list.filter((e) => e.date && Date.parse(e.date) > (Date.parse(since) || 0));
  let told = since;
  if (fresh.length) {
    const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: fresh.map((e) => e.url) });
    let ok = false;
    // Los buscadores de IndexNow se reparten los avisos. Bing suele rechazar los que salen de servidores compartidos
    for (const to of ['api.indexnow.org', 'www.bing.com', 'search.seznam.cz']) {
      const status = await fetch(`https://${to}/indexnow`, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8', 'User-Agent': AGENT }, body, signal: AbortSignal.timeout(15_000) }).then((r) => r.status, () => 0);
      ok = status === 200 || status === 202;
      if (ok) break;
      console.warn('IndexNow', to, status);
    }
    if (ok) told = new Date().toISOString();
    out.push({ que: 'Aviso a Bing', ok, nota: ok ? `Avisadas ${fresh.length} páginas con cambios` : 'No han admitido el aviso hoy. Se repite mañana; mientras tanto leen el mapa de la web' });
  } else out.push({ que: 'Aviso a Bing', ok: true, nota: 'Nada nuevo que avisar' });

  // El aviso a Bing se repite solo al día siguiente: no merece un correo
  const fails = out.filter((c) => !c.ok && c.que !== 'Aviso a Bing'), well = !fails.length;
  await env.DB.prepare('INSERT INTO revisiones (dia, hora, ok, detalle, avisado) VALUES (?, ?, ?, ?, ?) ON CONFLICT (dia) DO UPDATE SET hora = excluded.hora, ok = excluded.ok, detalle = excluded.detalle, avisado = excluded.avisado').bind(today(), new Date().toISOString(), Number(well), JSON.stringify(out), told).run();
  const before = rows ? Number(rows.ok) === 1 : true;
  if (!well && before) await notify(env, 'Algo no va bien en una de tus webs', ['La revisión automática de hoy ha encontrado esto:', ...fails.map((f) => `${f.que}: ${f.nota}.`), `Lo verás también en tu panel: https://${HOST}/panel`]);
  if (well && !before) await notify(env, 'Arreglado: tus webs vuelven a estar bien', ['La revisión automática de hoy no ha encontrado ningún fallo.']);
  return out;
}
