/** Idiomas de la web. Solo se usa al compilar. Las traducciones viven en traducciones/<idioma>.json: "frase en español": "frase traducida". */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { CONTACT } from './scripts/contact.ts';

export const LANGS = ['es', 'en', 'fr', 'de', 'it', 'pt'] as const;
export type Lang = (typeof LANGS)[number];
export const LANG: Record<Lang, { name: string; tag: string; og: string; inSpanish: string }> = {
  es: { name: 'Español', tag: 'es-ES', og: 'es_ES', inSpanish: 'Spanish' },
  en: { name: 'English', tag: 'en', og: 'en_US', inSpanish: 'English' },
  fr: { name: 'Français', tag: 'fr', og: 'fr_FR', inSpanish: 'French' },
  de: { name: 'Deutsch', tag: 'de', og: 'de_DE', inSpanish: 'German' },
  it: { name: 'Italiano', tag: 'it', og: 'it_IT', inSpanish: 'Italian' },
  pt: { name: 'Português', tag: 'pt', og: 'pt_PT', inSpanish: 'Portuguese' },
};
export const homePath = (l: Lang) => (l === 'es' ? '/' : `/${l}`);

// El idioma de la página que se está escribiendo. Todo el proceso es síncrono, así que basta una variable.
let now: Lang = 'es';
export const lang = () => now;
export function using<T>(l: Lang, fn: () => T): T {
  const before = now;
  now = l;
  try { return fn(); } finally { now = before; }
}

const books = new Map<Lang, Record<string, string>>();
const book = (l: Lang) => {
  if (!books.has(l)) { const f = `traducciones/${l}.json`; books.set(l, existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}); }
  return books.get(l)!;
};
export const reloadBooks = () => books.clear();

/** Frases que aún no tienen traducción. La compilación se detiene si queda alguna: así nunca sale una página a medio traducir. */
export const missing = new Map<Lang, Set<string>>();
const APP = '(DNI Growth|DNI Gym|DNI Directos|Corredera Gourmet)';
/** Frases que se montan con otras ya traducidas: solo se traduce cada pieza una vez. */
const BUILT: [RegExp, (...m: string[]) => string][] = [
  [new RegExp(`^${APP}$`), (a) => a],
  [new RegExp(`^${APP}: (.+?)\\. (.+)$`), (a, b, c) => `${a}: ${t(b)}. ${t(c)}`],
  [new RegExp(`^${APP} en el móvil$`), (a) => `${a}, ${t('en el móvil')}`],
  [new RegExp(`^Funciones de ${APP}$`), (a) => `${a}: ${t('Funciones')}`],
  [new RegExp(`^Ver el proyecto ${APP} en detalle$`), (a) => `${a}: ${t('Ver en detalle')}`],
  [new RegExp(`^Grabación del panel de ${APP}$`), (a) => `${a}: ${t('grabación del panel')}`],
  [/^Abrir ([a-z]+\.com)$/, (a) => `${t('Abrir')} ${a}`],
  [/^Hola Dody, me interesa este servicio: (.+)\.$/, (a) => `${t('Hola Dody, me interesa este servicio:')} ${t(a)}.`],
  [/^Más sobre (.+)$/, (a) => `${t('Saber más')}: ${t(a)}`],
  [/^1 de 7$/, () => `1 ${t('de')} 7`],
];
export function t(s: string): string {
  if (now === 'es') return s;
  const hit = book(now)[s];
  if (hit !== undefined) return hit;
  for (const [re, make] of BUILT) { const m = re.exec(s); if (m) return make(...m.slice(1)); }
  if (!missing.has(now)) missing.set(now, new Set());
  missing.get(now)!.add(s);
  return s;
}
export function checkMissing() {
  if (!missing.size) return;
  const list = [...missing].map(([l, s]) => `traducciones/${l}.json:\n${[...s].map((x) => `  ${JSON.stringify(x)}`).join('\n')}`).join('\n');
  missing.clear();
  throw new Error(`Faltan traducciones.\n${list}`);
}

// Nombres propios y datos que se escriben igual en todos los idiomas
const SAME = new RegExp(`^(${['Dody', 'Ibraguimov', 'Studio', 'Dody Ibraguimov', 'Ibraguimov Studio', 'DNI Growth', 'DNI Gym', 'DNI Directos', 'Corredera Gourmet', 'WhatsApp', 'SEO', 'GEO', 'AEO', 'Reels, TikTok y Shorts'].slice(0, -1).join('|')})$`);
const keep = (s: string) => s.startsWith('{{') || !/\p{L}{2}/u.test(s) || SAME.test(s) || s.replace(/&nbsp;/g, ' ') === CONTACT.phone || s === CONTACT.email || /^[a-z-]+\.com$/.test(s);
const phrase = (s: string) => { const k = s.replace(/\s+/g, ' ').trim(); return keep(k) ? s : `${/^\s/.test(s) ? ' ' : ''}${t(k)}${/\s$/.test(s) ? ' ' : ''}`; };
const ATTR = /\b(alt|aria-label|placeholder|data-cur|value|content|title)="([^"]*)"/g;

/** Traduce una página ya montada en español: textos, descripciones de imágenes y mensajes de WhatsApp o correo. */
export function tr(html: string): string {
  if (now === 'es') return html;
  let off = '';
  return html.split(/(<[^>]+>)/).map((x) => {
    if (off) { if (x === off) off = ''; return x; }
    if (!x.startsWith('<')) return phrase(x);
    const raw = /^<(script|style)\b/.exec(x);
    if (raw) { off = `</${raw[1]}>`; return x; }
    const meta = x.startsWith('<meta');
    return x.replace(ATTR, (m, a: string, v: string) => {
      if (a === 'content' && !(meta && /"(description|og:title|og:description)"/.test(x))) return m;
      if (a === 'value' && !x.includes('type="radio"')) return m;
      return `${a}="${phrase(v)}"`;
    }).replace(/href="(https:\/\/wa\.me\/\d+\?text=|mailto:[^"?]+\?subject=)([^"]*)"/g, (_, a: string, v: string) => `href="${a}${v.split('&amp;body=').map((y) => encodeURIComponent(t(decodeURIComponent(y)))).join('&amp;body=')}"`);
  }).join('');
}

/** Frases que escriben los programas del navegador: t('…') dentro de src/scripts. */
let says: string[] | null = null;
const scriptTexts = () => (says ??= [...new Set(readdirSync('src/scripts').flatMap((f) => [...readFileSync(`src/scripts/${f}`, 'utf8').matchAll(/\bt\('((?:[^'\\]|\\.)+)'\)/g)].map((m) => m[1]!)))]);
export const scriptBook = () => (now === 'es' ? '' : `<script type="application/json" id="tx">${JSON.stringify(Object.fromEntries(scriptTexts().map((s) => [s, t(s)]))).replace(/</g, '\\u003c')}</script>\n`);
