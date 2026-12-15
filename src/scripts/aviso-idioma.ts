import { $ } from './motion';

/** En cada idioma, para que lo entienda quien lo necesita. */
const SAY: Record<string, string> = {
  es: 'Esta página también está en español', en: 'This page is also in English', fr: 'Cette page existe en français',
  de: 'Diese Seite gibt es auch auf Deutsch', it: 'Questa pagina è anche in italiano', pt: 'Esta página também está em português',
};

/** Propone la versión en el idioma del navegador. No redirige ni guarda nada: quien visita decide. */
export function hint() {
  const now = document.documentElement.lang.slice(0, 2);
  if (navigator.languages.some((l) => l.slice(0, 2) === now)) return;
  const want = navigator.languages.map((l) => l.slice(0, 2)).find((l) => l in SAY), link = want && $<HTMLLinkElement>(`link[rel=alternate][hreflang="${want}"]`);
  if (!want || !link || new URL(document.referrer || 'a:b').host === location.host) return;
  const box = document.createElement('p'), a = document.createElement('a'), x = document.createElement('button');
  box.className = 'avi';
  Object.assign(a, { href: new URL(link.href).pathname, hreflang: want, lang: want, textContent: SAY[want] });
  Object.assign(x, { type: 'button', textContent: '×', ariaLabel: want === 'es' ? 'Cerrar' : 'Close' });
  x.addEventListener('click', () => box.remove());
  box.append(a, x);
  $('.nav')!.after(box);
}
