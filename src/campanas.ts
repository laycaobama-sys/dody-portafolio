/**
 * Campañas de temporada: plantillas y cálculo del precio. Lo usan el panel (para enseñar el precio antes de encender)
 * y el servidor (para comprobar lo que se guarda). Las reglas son las mismas que aplican DNI Directos y DNI Growth al
 * cobrar, así lo que se ve aquí es lo que paga el cliente.
 */
export type Tema = 'rebajas' | 'verano' | 'septiembre' | 'black-friday' | 'navidad';
export type AppCampana = 'directos' | 'growth';
export interface Plantilla { id: string; nombre: string; tema: Tema; desde: [number, number]; dias: number; sugerido: Record<AppCampana, number>; titular: (pct: number) => string; por: string }

/** Cuarto jueves de noviembre + 1 = Black Friday. */
const blackFriday = (y: number) => { const d = new Date(Date.UTC(y, 10, 1)); const jueves = (4 - d.getUTCDay() + 7) % 7 + 1 + 21; return [11, jueves + 1] as [number, number]; };

export const PLANTILLAS: Plantilla[] = [
  { id: 'rebajas', nombre: 'Rebajas de enero', tema: 'rebajas', desde: [1, 7], dias: 25, sugerido: { directos: 20, growth: 25 }, titular: (p) => `Rebajas de enero: hasta −${p} % en tu primer pago`, por: 'Mucha gente se pone objetivos nuevos en enero y busca herramientas.' },
  { id: 'verano', nombre: 'Verano', tema: 'verano', desde: [7, 1], dias: 31, sugerido: { directos: 15, growth: 20 }, titular: (p) => `Verano: hasta −${p} % en tu primer pago`, por: 'Mes flojo: un descuento corto mantiene altas.' },
  { id: 'septiembre', nombre: 'Vuelta al trabajo', tema: 'septiembre', desde: [9, 1], dias: 15, sugerido: { directos: 15, growth: 20 }, titular: (p) => `Vuelta al trabajo: hasta −${p} % en tu primer pago`, por: 'Empresas y creadores retoman proyectos tras el verano.' },
  { id: 'black-friday', nombre: 'Black Friday', tema: 'black-friday', desde: [11, 0], dias: 4, sugerido: { directos: 30, growth: 40 }, titular: (p) => `Black Friday: hasta −${p} % en tu primer pago`, por: 'La semana del año en que más se compra: de viernes a Cyber Monday.' },
  { id: 'navidad', nombre: 'Navidad', tema: 'navidad', desde: [12, 15], dias: 23, sugerido: { directos: 20, growth: 25 }, titular: (p) => `Navidad: hasta −${p} % en tu primer pago`, por: 'Regalos de empresa y planes para el año nuevo, hasta Reyes.' },
];

const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
export const sumaDias = (fecha: string, n: number) => new Date(Date.parse(`${fecha}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** Próximas fechas de una plantilla que aún no han terminado (primer y último día, ambos incluidos). */
export function fechas(p: Plantilla, hoy: string): [string, string] {
  for (const y of [+hoy.slice(0, 4), +hoy.slice(0, 4) + 1]) {
    const [m, d] = p.id === 'black-friday' ? blackFriday(y) : p.desde;
    const a = iso(y, m, d), b = sumaDias(a, p.dias - 1);
    if (b >= hoy) return [a < hoy ? hoy : a, b];
  }
  return [hoy, sumaDias(hoy, p.dias - 1)];
}

/** Medianoche de un día en Madrid, en milisegundos (vale con horario de invierno y de verano). */
export function medianoche(fecha: string): number {
  for (const off of ['+01:00', '+02:00']) {
    const t = Date.parse(`${fecha}T00:00:00${off}`);
    if (new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', hourCycle: 'h23' }).format(t) === '00') return t;
  }
  return Date.parse(`${fecha}T00:00:00+01:00`);
}

/** DNI Directos: el descuento se recorta para no bajar nunca del precio mínimo (fundador anual). Igual que en la app. */
export function pctDirectos(pct: number, precio: number, minimo: number) {
  if (!(precio > 0) || !(pct > 0)) return 0;
  return Math.max(0, Math.min(Math.trunc(pct), 60, Math.floor((1 - minimo / precio) * 100 + 1e-9)));
}
/** DNI Growth: tope del 50 %. Igual que en la app. */
export const pctGrowth = (pct: number, precio: number) => (precio > 0 && pct > 0 ? Math.min(Math.trunc(pct), 50) : 0);
export const conPct = (eur: number, pct: number) => Math.round(eur * (100 - pct)) / 100;
