// Avisa a Bing y al resto de buscadores con IndexNow de que la web ha cambiado.
// ChatGPT y Copilot usan el índice de Bing, por eso importa. Uso: npm run avisar (todo) · npm run avisar -- /precios /faq
const SITE = 'https://ibraguimovstudio.com', KEY = 'b0bad36ab0b850f091c15f5c97fbc362';
const want = process.argv.slice(2);
const xml = await (await fetch(`${SITE}/sitemap.xml`)).text(), all = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const urls = want.length ? all.filter((u) => want.includes(new URL(u).pathname)) : all;
if (!urls.length) throw new Error('Ninguna de esas páginas está en la web');
const k = await (await fetch(`${SITE}/${KEY}.txt`)).text();
if (k.trim() !== KEY) throw new Error('La clave no está publicada: primero npm run deploy');
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }) });
// 200: recibido · 202: recibido, comprobando la clave
if (![200, 202].includes(r.status)) throw new Error(`IndexNow respondió ${r.status}: ${(await r.text()).slice(0, 200)}`);
console.log(`Avisadas ${urls.length} páginas (respuesta ${r.status})`);
