/** Piezas que comparten las partes del panel: buscar, crear elementos y escribir cifras y fechas. */
export const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
export const fmt = new Intl.NumberFormat('es-ES'), one = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
export const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : '0 %');
export const day = (d: string, long = false) => new Date(`${d}T12:00:00Z`).toLocaleDateString('es-ES', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short' });
export const sum = <T>(a: T[], f: (x: T) => number) => a.reduce((t, x) => t + f(x), 0);

export type Kid = Node | string | null | false;
export function h(tag: string, props: Record<string, string> = {}, ...kids: Kid[]): HTMLElement {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) e.setAttribute(k, v);
  e.append(...kids.filter((k): k is Node | string => k !== null && k !== false));
  return e;
}
export function s(tag: string, props: Record<string, string | number> = {}, ...kids: (SVGElement | string)[]): SVGElement {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(props)) e.setAttribute(k, String(v));
  e.append(...kids);
  return e;
}
export const empty = (t: string) => h('p', { class: 'vacio' }, t);
