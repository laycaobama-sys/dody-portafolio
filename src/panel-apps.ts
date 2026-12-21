/** Pestaña «Aplicaciones»: usuarios, planes, dinero y avisos de DNI Growth, DNI Directos y DNI Gym, ya sumados. */
import { day, empty, fmt, h, sum, type Kid } from './panel-piezas';

type Rows = Record<string, string | number | null>[];
interface Ficha {
  usuarios: number | null; altas: number | null; activos: number | null; bloqueados: number | null;
  planes: Rows | null; dePago: number | null; mensualCents: number | null; mensualEstimado: boolean;
  cobradoCents: number | null; impagos: number | null; bajas: number | null; enPrueba: number | null; aMano: number | null;
  avisos: number | null; pendientes: number | null; uso: { nombre: string; n: number | null }[]; altasDia: Rows | null;
}
interface Datos { dias: number; desde: string; leido: string; directos: Ficha; growth: Ficha; gym: Ficha }

interface App { id: 'growth' | 'directos' | 'gym'; nombre: string; web: string; panel: string; que: string; avisos: string; pendientes: string; gratis?: boolean }
export const APPS: App[] = [
  { id: 'growth', nombre: 'DNI Growth', web: 'https://dnigrowth.com', panel: 'https://dnigrowth.com/app/admin', que: 'Auditorías y posicionamiento para negocios', avisos: 'avisos', pendientes: 'solicitudes' },
  { id: 'directos', nombre: 'DNI Directos', web: 'https://dnidirectos.com', panel: 'https://dnidirectos.com/admin', que: 'Canales que emiten las 24 horas', avisos: 'avisos sin leer', pendientes: 'peticiones de plan sin contestar' },
  { id: 'gym', nombre: 'DNI Gym', web: 'https://dnigym.com', panel: 'https://dnigym.com/admin', que: 'Rutinas, comida y progreso. Gratis', avisos: 'incidencias nuevas', pendientes: 'mensajes sin contestar', gratis: true },
];
const PLAN: Record<string, string> = { free: 'Gratis', gratis: 'Gratis', trial: 'Prueba', starter: 'Starter', growth: 'Growth', pro: 'Pro', agency: 'Agencia', founder: 'Fundador', creator: 'Creador', business: 'Empresa' };
const euro = (c: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: c % 100 ? 2 : 0 }).format(c / 100);
const n = (v: number | null) => (v == null ? '—' : fmt.format(v));
const total = (d: Datos, k: keyof Ficha) => { const v = [d.growth, d.directos, d.gym].map((f) => f[k] as number | null); return v.every((x) => x == null) ? null : sum(v, (x) => x ?? 0); };

function chispa(rows: Rows | null, desde: string, dias: number) {
  const at = new Map((rows ?? []).map((r) => [String(r.dia), Number(r.n)])), list: { d: string; v: number }[] = [];
  for (let i = 0; i < dias; i++) { const d = new Date(Date.parse(`${desde}T12:00:00Z`) + i * 864e5).toISOString().slice(0, 10); list.push({ d, v: at.get(d) ?? 0 }); }
  const step = dias > 92 ? 7 : 1, bars: { d: string; v: number }[] = [];
  for (let i = 0; i < list.length; i += step) bars.push({ d: list[i]!.d, v: sum(list.slice(i, i + step), (x) => x.v) });
  const top = Math.max(1, ...bars.map((b) => b.v));
  return h('div', { class: 'chispa', role: 'img', 'aria-label': `Altas por ${step > 1 ? 'semana' : 'día'}: ${sum(bars, (b) => b.v)} en total` },
    ...bars.map((b) => h('i', { style: `height:${Math.max(4, (b.v / top) * 100)}%`, class: b.v ? 'si' : '', title: `${step > 1 ? 'Semana del ' : ''}${day(b.d)}: ${b.v} ${b.v === 1 ? 'alta' : 'altas'}` })));
}

function ficha(a: App, f: Ficha, d: Datos) {
  const fila = (t: string, v: Kid, nota?: string) => h('div', {}, h('dt', {}, t), h('dd', {}, v, nota ? h('small', {}, nota) : null));
  const planes = (f.planes ?? []).filter((p) => Number(p.n) > 0), todos = sum(planes, (p) => Number(p.n));
  const dinero = a.gratis
    ? [fila('Cobros', 'No cobra', 'Es gratis para todos')]
    : [
        fila('Pagan ahora', n(f.dePago)),
        fila('Ingresos al mes', f.mensualCents == null ? '—' : euro(f.mensualCents), f.mensualEstimado ? 'Calculado con el precio de cada plan' : 'Lo que suman sus suscripciones'),
        ...(f.cobradoCents !== null ? [fila(`Cobrado ${d.dias === 1 ? 'hoy' : `en ${d.dias} días`}`, euro(f.cobradoCents), 'Facturas pagadas, IVA incluido')] : []),
        ...(f.enPrueba ? [fila('Probando gratis', n(f.enPrueba))] : []),
        ...(f.aMano ? [fila('Con plan puesto a mano', n(f.aMano), 'Sin pagar: lo diste tú')] : []),
      ];
  return h('article', { class: `app app--${a.id}` },
    h('header', {}, h('h2', {}, h('a', { href: a.web, target: '_blank', rel: 'noopener' }, a.nombre)), h('p', {}, a.que)),
    h('p', { class: 'gran' }, n(f.usuarios)), h('p', {}, f.usuarios === 1 ? 'usuario registrado' : 'usuarios registrados'),
    h('dl', { class: 'app__d' },
      fila(`Altas ${d.dias === 1 ? 'hoy' : `en ${d.dias} días`}`, n(f.altas)),
      fila('Han entrado en 30 días', n(f.activos)),
      ...dinero,
      ...f.uso.filter((u) => u.n !== null).map((u) => fila(u.nombre[0]!.toUpperCase() + u.nombre.slice(1), n(u.n)))),
    chispa(f.altasDia, d.desde, d.dias),
    planes.length ? h('div', { class: 'app__p' }, h('h3', {}, 'Cuentas por plan'), h('ul', {}, ...planes.map((p) => h('li', {}, h('span', {}, PLAN[String(p.plan)] ?? String(p.plan)), h('b', {}, fmt.format(Number(p.n))), h('i', { style: `width:${(Number(p.n) / todos) * 100}%` }))))) : null,
    h('p', { class: 'app__b' }, h('a', { class: 'boton', href: a.panel, target: '_blank', rel: 'noopener' }, 'Abrir su panel de dueño'), h('a', { href: a.web, target: '_blank', rel: 'noopener' }, 'Ver la web')));
}

function atencion(d: Datos) {
  const out: { app: App; t: string }[] = [];
  for (const a of APPS) {
    const f = d[a.id];
    if (f.impagos) out.push({ app: a, t: `${f.impagos} ${f.impagos === 1 ? 'cliente no ha podido pagar' : 'clientes no han podido pagar'}` });
    if (f.bajas) out.push({ app: a, t: `${f.bajas} ${f.bajas === 1 ? 'cliente ha pedido la baja' : 'clientes han pedido la baja'}` });
    if (f.avisos) out.push({ app: a, t: `${f.avisos} ${a.avisos}` });
    if (f.pendientes) out.push({ app: a, t: `${f.pendientes} ${a.pendientes}` });
    if (f.bloqueados) out.push({ app: a, t: `${f.bloqueados} ${f.bloqueados === 1 ? 'usuario bloqueado' : 'usuarios bloqueados'}` });
  }
  const sinLeer = APPS.filter((a) => d[a.id].usuarios === null);
  for (const a of sinLeer) out.push({ app: a, t: 'No se han podido leer sus datos ahora. Se reintenta solo.' });
  return h('section', { class: 'pz pz--5 atn', 'aria-labelledby': 'h-atn' }, h('h2', { id: 'h-atn' }, 'Necesita tu atención'),
    out.length ? h('ul', {}, ...out.map((x) => h('li', {}, h('b', {}, x.app.nombre), x.t, h('a', { href: x.app.panel, target: '_blank', rel: 'noopener' }, 'Resolver')))) : empty('Nada pendiente. Sin impagos, sin bajas y sin avisos.'));
}

export function pinta(box: HTMLElement, d: Datos) {
  const cents = total(d, 'mensualCents');
  box.replaceChildren(
    h('section', { class: 'cima cima--apps' },
      h('div', { class: 'cima__n' }, h('h1', {}, 'Tus aplicaciones'), h('p', { class: 'cifra' }, n(total(d, 'usuarios'))), h('p', { class: 'delta' }, 'usuarios entre las tres'),
        h('dl', { class: 'kpi' },
          h('div', {}, h('dt', {}, `Altas ${d.dias === 1 ? 'hoy' : `en ${d.dias} días`}`), h('dd', {}, n(total(d, 'altas')))),
          h('div', {}, h('dt', {}, 'Pagan ahora'), h('dd', {}, n(total(d, 'dePago')))),
          h('div', {}, h('dt', {}, 'Ingresos al mes'), h('dd', {}, cents == null ? '—' : euro(cents))),
          h('div', {}, h('dt', {}, 'Han entrado en 30 días'), h('dd', {}, n(total(d, 'activos')))))),
      atencion(d)),
    h('div', { class: 'apps' }, ...APPS.map((a) => ficha(a, d[a.id], d))),
    h('section', { class: 'notas' }, h('h2', {}, 'De dónde sale cada dato'), h('ul', {},
      h('li', {}, h('b', {}, 'Todo es real. '), `Sale de la base de datos de cada aplicación, leída a las ${new Date(d.leido).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}. Aquí solo llegan totales: ningún correo ni nombre sale de cada aplicación.`),
      h('li', {}, h('b', {}, 'Ingresos al mes. '), 'En DNI Directos es lo que suman las suscripciones activas. DNI Growth no guarda sus facturas, así que se calcula con el precio de cada plan: el cobro exacto está en Stripe.'),
      h('li', {}, h('b', {}, 'Cuentas por plan. '), 'Una cuenta puede tener varios usuarios. Las de plan puesto a mano no pagan: son las que diste tú, por ejemplo para probar.'),
      h('li', {}, h('b', {}, 'Quitar, poner y cambiar. '), 'Cada aplicación lo hace en su propio panel de dueño, con su doble verificación. Así nadie puede tocar a tus clientes aunque adivine la clave de este panel.'))));
}

let pide = 0;
export async function muestra(box: HTMLElement, dias: number, fuera: () => void) {
  const yo = ++pide;
  if (!box.childElementCount) box.replaceChildren(empty('Leyendo tus aplicaciones…'));
  box.classList.add('lee');
  try {
    const r = await fetch(`/panel/aplicaciones?dias=${dias}`, { credentials: 'same-origin' });
    if (r.status === 401) return fuera();
    if (!r.ok) throw new Error(String(r.status));
    const d = await r.json() as Datos;
    if (yo === pide) pinta(box, d);
  } catch {
    if (yo === pide) box.replaceChildren(empty('No se han podido leer tus aplicaciones. Prueba otra vez en un momento.'));
  } finally { box.classList.remove('lee'); }
}
