import { $ } from './motion';
import { source } from './origin';

export type Event = 'ver' | 'whatsapp' | 'telefono' | 'correo' | 'formulario' | 'contacto' | 'agenda' | 'herramienta' | 'carga-rapida' | 'carga-media' | 'carga-lenta';

const nv = navigator as Navigator & { globalPrivacyControl?: boolean };
// No cuenta a quien pide no ser rastreado, ni a los robots, ni las pruebas en local
const off = nv.globalPrivacyControl === true || nv.doNotTrack === '1' || nv.webdriver || /^(localhost|127\.)/.test(location.hostname);
const from = source(document.referrer, location.hostname);
const sent = new Set<Event>();

/** Suma uno a un contador diario. Sin cookies, sin identificadores y una sola vez por página. */
export function track(tipo: Event) {
  if (off || sent.has(tipo)) return;
  sent.add(tipo);
  navigator.sendBeacon('/e', JSON.stringify({ tipo, pagina: location.pathname.replace(/(.)\/$/, '$1'), origen: from }));
}

export function metrics() {
  track('ver');
  document.addEventListener('click', (e) => {
    const href = (e.target as Element).closest?.('a')?.getAttribute('href') ?? '';
    if (href.startsWith('https://wa.me')) track('whatsapp');
    else if (href.startsWith('tel:')) track('telefono');
    else if (href.startsWith('mailto:')) track('correo');
  }, { capture: true });
  const c = $('#contacto');
  if (c) new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); track('contacto'); } }, { threshold: 0.2 }).observe(c);
  // Velocidad real, en tres escalones
  let lcp = 0;
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch { return; }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && lcp) track(lcp < 2500 ? 'carga-rapida' : lcp < 4000 ? 'carga-media' : 'carga-lenta'); }, { once: true });
}
