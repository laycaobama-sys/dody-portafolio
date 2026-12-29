export const SOURCES = ['directo', 'interno', 'google', 'ficha-google', 'bing', 'duckduckgo', 'otro-buscador', 'chatgpt', 'perplexity', 'claude', 'gemini', 'copilot', 'otra-ia', 'redes', 'anuncio', 'tarjeta', 'proyectos', 'otra-web'] as const;
export type Source = (typeof SOURCES)[number];

const KNOWN: [RegExp, Source][] = [
  [/(^|\.)(chatgpt|openai)\.com$/, 'chatgpt'], [/(^|\.)perplexity\.ai$/, 'perplexity'], [/(^|\.)claude\.(ai|com)$/, 'claude'], [/^gemini\.google\.com$/, 'gemini'], [/^copilot\.(microsoft\.)?com$/, 'copilot'],
  [/(^|\.)(you|grok|deepseek|meta|mistral|phind|poe)\.(com|ai)$/, 'otra-ia'],
  [/(^|\.)google\.[a-z.]+$/, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)duckduckgo\.com$/, 'duckduckgo'], [/(^|\.)(ecosia\.org|qwant\.com|yahoo\.com|startpage\.com|search\.brave\.com|yandex\.[a-z.]+)$/, 'otro-buscador'],
  [/(^|\.)(instagram|facebook|tiktok|linkedin|youtube|x|twitter|reddit|pinterest|threads|whatsapp|telegram)\.(com|net|org)$|^(t\.co|lnkd\.in|youtu\.be|t\.me)$/, 'redes'],
  [/(^|\.)(dnigrowth|dnigym|dnidirectos|correderamadrid)\.com$/, 'proyectos'],
];
const named = (host: string) => KNOWN.find(([re]) => re.test(host))?.[1];

const label = (search: string) => (new URLSearchParams(search).get('utm_source') ?? '').toLowerCase();
const isAd = (tag: string) => /^anuncio(-|$)/.test(tag);

/** De dónde llega la visita, reducido a una categoría: nunca se envía la dirección completa. */
export function source(referrer: string, host: string, search = ''): Source {
  let from = '';
  try { from = new URL(referrer).hostname.replace(/^www\./, ''); } catch { /* sin página anterior */ }
  if (from === host) return 'interno';
  // Enlaces propios señalados, como el de la ficha de Google, y los que marca ChatGPT
  const tag = label(search);
  if (tag === 'ficha-google' || tag === 'tarjeta') return tag;
  if (isAd(tag)) return 'anuncio';
  return named(from) ?? named(tag) ?? named(`${tag}.com`) ?? (from ? 'otra-web' : 'directo');
}

/** Quien entra por un anuncio y contacta desde la página siguiente también cuenta para el anuncio. Solo mira la página anterior; no guarda nada. */
export function credit(from: Source, referrer: string): Source {
  if (from !== 'interno') return from;
  try { return isAd(label(new URL(referrer).search)) ? 'anuncio' : from; } catch { return from; }
}

/** Cuánto ha estado abierta la página, en tramos. */
export const TIMES = ['0-10', '10-30', '30-60', '60-180', '180+'] as const;
export const timeStep = (s: number) => (s < 10 ? TIMES[0] : s < 30 ? TIMES[1] : s < 60 ? TIMES[2] : s < 180 ? TIMES[3] : TIMES[4]);
/** Hasta dónde se ha leído, en cuartos. */
export const DEPTHS = ['0', '25', '50', '75', '100'] as const;
export const depthStep = (k: number) => (k >= 0.97 ? DEPTHS[4] : DEPTHS[Math.floor(k * 4)] ?? DEPTHS[0]);
