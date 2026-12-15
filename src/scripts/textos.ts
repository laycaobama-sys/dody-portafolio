/** Textos que escriben los programas. En español van tal cual; en las demás páginas se leen de la traducción que lleva la propia página. */
const el = typeof document === 'undefined' ? null : document.getElementById('tx');
const book: Record<string, string> = el ? JSON.parse(el.textContent!) : {};
export const t = (s: string) => book[s] ?? s;
