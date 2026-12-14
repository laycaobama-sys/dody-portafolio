/** De dónde llega la visita, reducido a una categoría: nunca se envía la dirección completa. */
export function source(referrer: string, host: string): string {
  let from = '';
  try { from = new URL(referrer).hostname.replace(/^www\./, ''); } catch { return 'directo'; }
  if (from === host) return 'interno';
  const known: [RegExp, string][] = [[/(^|\.)(chatgpt|openai)\.com$/, 'chatgpt'], [/(^|\.)perplexity\.ai$/, 'perplexity'], [/(^|\.)claude\.ai$/, 'claude'], [/^gemini\.google\.com$/, 'gemini'], [/^copilot\.microsoft\.com$/, 'copilot'],
    [/(^|\.)google\.[a-z.]+$/, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)duckduckgo\.com$/, 'duckduckgo'], [/(^|\.)(instagram|facebook|tiktok|linkedin|youtube|x)\.com$|^(t\.co|lnkd\.in)$/, 'redes'], [/(^|\.)(dnigrowth|dnigym|dnidirectos|correderamadrid)\.com$/, 'proyectos']];
  return known.find(([re]) => re.test(from))?.[1] ?? 'otra-web';
}
