/** Panel privado de visitas. Pide los datos ya sumados y los dibuja; no guarda nada en el navegador. */
import { checks, reviews, type Daily } from './panel-opiniones';
import { $, day, empty, fmt, h, one, pct, s, sum, type Kid } from './panel-piezas';

interface Row { [k: string]: string | number | null }
interface Ads { directos: Row[] | null; growth: Row[] | null }
interface Data {
  dias: number; desde: string; hoy: string; antes: string; leido: string; inicio: string | null; inicioDetalle: string | null;
  porDia: { dia: string; tipo: string; dentro: number; n: number }[]; origenes: { origen: string; tipo: string; n: number }[];
  paginas: { pagina: string; vistas: number; entradas: number; contactos: number }[]; dims: { dim: string; valor: string; n: number }[];
  retencion: { pagina: string; dim: string; valor: string; n: number }[]; robots: { robot: string; n: number; paginas: number; ultimo: string }[];
  otros: { directos: Row[] | null; gym: Row[] | null; gymAltas: number | null; growth: Row[] | null; anuncios?: Ads } | null;
  revisiones: Daily[];
}

// ——— Etiqueta que sigue al puntero ———
const tip = $('[data-tip]');
function say(x: number, y: number, title: string, rows: [string, string, string?][]) {
  tip.replaceChildren(h('p', {}, title), ...rows.map(([v, n, c]) => h('div', {}, c ? h('i', { style: `background:${c}` }) : null, h('b', {}, v), n)));
  tip.hidden = false;
  const b = tip.getBoundingClientRect();
  tip.style.transform = `translate(${Math.max(8, Math.min(innerWidth - b.width - 8, x + 16))}px,${Math.max(8, y - b.height - 14)}px)`;
}
const hush = () => { tip.hidden = true; };
addEventListener('scroll', hush, { passive: true });

// ——— Gráficas ———
const S1 = '#CF8848', S2 = '#5B74E8', GRID = '#1E2745';
function scale(max: number): number[] {
  const raw = Math.max(1, max) / 3, p = 10 ** Math.floor(Math.log10(raw)), step = Math.max(1, [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw)!);
  return Array.from({ length: Math.ceil(Math.max(1, max) / step) + 1 }, (_, i) => i * step);
}
interface Serie { name: string; color: string; data: number[] }

function lines(box: HTMLElement, labels: string[], long: string[], series: Serie[]) {
  const W = Math.max(320, box.clientWidth), H = W < 560 ? 230 : 320, L = 40, R = 14, T = 12, B = 28;
  const ticks = scale(Math.max(...series.flatMap((q) => q.data))), top = ticks.at(-1)!, n = labels.length;
  const x = (i: number) => (n === 1 ? (L + W - R) / 2 : L + (i / (n - 1)) * (W - L - R)), y = (v: number) => T + (1 - v / top) * (H - T - B);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', tabindex: 0, 'aria-label': `Evolución de ${series.map((q) => q.name.toLowerCase()).join(' y ')}. Los datos están en la tabla de debajo.` });
  for (const t of ticks) svg.append(s('line', { x1: L, x2: W - R, y1: y(t), y2: y(t), stroke: GRID }), s('text', { x: L - 10, y: y(t) + 4, 'text-anchor': 'end' }, fmt.format(t)));
  const every = Math.max(1, Math.ceil(n / Math.floor((W - L) / 74)));
  labels.forEach((t, i) => { if ((n - 1 - i) % every === 0) svg.append(s('text', { x: x(i), y: H - 6, 'text-anchor': i === n - 1 && n > 1 ? 'end' : i ? 'middle' : 'start' }, t)); });
  const path = (d: number[]) => d.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  svg.append(s('path', { d: `${path(series[0]!.data)}L${x(n - 1)} ${y(0)}L${x(0)} ${y(0)}Z`, fill: series[0]!.color, opacity: 0.12 }));
  for (const q of [...series].reverse()) {
    svg.append(s('path', { class: 'dib', pathLength: 1, d: path(q.data), fill: 'none', stroke: q.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    svg.append(s('circle', { cx: x(n - 1), cy: y(q.data[n - 1]!), r: 4.5, fill: q.color, stroke: '#05060D', 'stroke-width': 2 }));
  }
  const rule = s('line', { y1: T, y2: H - B, stroke: '#8D95B2', opacity: 0 }), dots = series.map((q) => s('circle', { r: 5, fill: q.color, stroke: '#05060D', 'stroke-width': 2, opacity: 0 }));
  svg.append(rule, ...dots);
  let at = n - 1;
  const show = (i: number) => {
    at = Math.max(0, Math.min(n - 1, i));
    rule.setAttribute('x1', String(x(at))); rule.setAttribute('x2', String(x(at))); rule.setAttribute('opacity', '.7');
    dots.forEach((d, j) => { d.setAttribute('cx', String(x(at))); d.setAttribute('cy', String(y(series[j]!.data[at]!))); d.setAttribute('opacity', '1'); });
    const b = svg.getBoundingClientRect(), k = b.width / W;
    say(b.left + x(at) * k, b.top + y(Math.max(...series.map((q) => q.data[at]!))) * k, long[at]!, series.map((q) => [fmt.format(q.data[at]!), q.name.toLowerCase(), q.color]));
  };
  const clear = () => { hush(); rule.setAttribute('opacity', '0'); dots.forEach((d) => d.setAttribute('opacity', '0')); };
  svg.addEventListener('pointermove', (e) => { const b = svg.getBoundingClientRect(), px = ((e as PointerEvent).clientX - b.left) / b.width * W; show(n === 1 ? 0 : Math.round((px - L) / (W - L - R) * (n - 1))); });
  svg.addEventListener('pointerleave', clear);
  svg.addEventListener('focus', () => { if (svg.matches(':focus-visible')) show(at); });
  svg.addEventListener('blur', clear);
  svg.addEventListener('keydown', (e) => { const d = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[(e as KeyboardEvent).key]; if (d) { e.preventDefault(); show(at + d); } });
  box.replaceChildren(svg);
}

interface Column { label: string; long: string; n: number; text?: string }
function columns(box: HTMLElement, items: Column[], o: { color?: string; height?: number; max?: number; values?: 'all'; unit?: string; every?: number }) {
  const W = Math.max(240, box.clientWidth), H = o.height ?? 210, T = 24, B = 26, slot = W / items.length, bw = Math.min(24, Math.max(3, slot - 2)), top = o.max ?? Math.max(1, ...items.map((i) => i.n));
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}` }), base = H - B, best = items.findIndex((i) => i.n === Math.max(...items.map((k) => k.n)));
  svg.append(s('line', { x1: 0, x2: W, y1: base, y2: base, stroke: GRID }));
  items.forEach((it, i) => {
    const cx = slot * (i + 0.5), hh = (it.n / top) * (base - T), r = Math.min(4, hh, bw / 2), x = cx - bw / 2, y = base - hh;
    const hit = s('rect', { class: 'hit', x: cx - slot / 2, y: 0, width: slot, height: base, tabindex: 0, role: 'img', 'aria-label': `${it.long}: ${it.text ?? fmt.format(it.n)}` });
    const tell = () => { const b = svg.getBoundingClientRect(), k = b.width / W; say(b.left + cx * k, b.top + y * k, it.long, [[it.text ?? fmt.format(it.n), o.unit ?? '']]); };
    hit.addEventListener('pointermove', tell);
    hit.addEventListener('focus', tell);
    hit.addEventListener('pointerleave', hush);
    hit.addEventListener('blur', hush);
    svg.append(hit);
    if (it.n) svg.append(s('path', { class: 'col sube', style: `animation-delay:${i * 18}ms`, fill: o.color ?? S1, 'pointer-events': 'none', d: `M${x} ${base}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + bw - r}Q${x + bw} ${y} ${x + bw} ${y + r}V${base}Z` }));
    if (it.n && (o.values === 'all' || i === best)) svg.append(s('text', { class: 'val', x: cx, y: y - 8, 'text-anchor': 'middle' }, it.text ?? fmt.format(it.n)));
    if (it.label && i % (o.every ?? 1) === 0) svg.append(s('text', { x: cx, y: H - 6, 'text-anchor': 'middle' }, it.label));
  });
  box.replaceChildren(svg);
}

function bars(items: { name: string; n: number }[], total: number, limit = 8): HTMLElement {
  const shown = items.slice(0, limit), rest = sum(items.slice(limit), (i) => i.n);
  if (rest) shown.push({ name: 'El resto', n: rest });
  const max = Math.max(1, ...shown.map((i) => i.n));
  return h('ol', { class: 'bar' }, ...shown.map((i, k) => h('li', { title: i.name }, h('b', {}, i.name), h('span', {}, fmt.format(i.n), h('small', {}, pct(i.n, total))), h('i', { style: `--w:${(i.n / max) * 100}%;--n:${k}` }))));
}
function table(head: [string, boolean?][], rows: Kid[][]): HTMLElement {
  return h('table', {}, h('thead', {}, h('tr', {}, ...head.map(([t, num]) => h('th', { scope: 'col', ...(num ? { class: 'num' } : {}) }, t)))), h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((c, i) => h('td', head[i]![1] ? { class: 'num' } : {}, c))))));
}

// ——— Nombres ———
const FROM: Record<string, string> = { directo: 'Directo o sin identificar', google: 'Google', 'ficha-google': 'Ficha de Google', bing: 'Bing', duckduckgo: 'DuckDuckGo', 'otro-buscador': 'Otro buscador', chatgpt: 'ChatGPT', perplexity: 'Perplexity', claude: 'Claude', gemini: 'Gemini', copilot: 'Copilot', 'otra-ia': 'Otra IA', redes: 'Redes sociales', anuncio: 'Anuncios de pago', tarjeta: 'Tarjeta de visita', proyectos: 'Tus otros proyectos', 'otra-web': 'Otras webs' };
const AI = ['chatgpt', 'perplexity', 'claude', 'gemini', 'copilot', 'otra-ia'];
const DOES: [string, string][] = [['contacto', 'Llegan al formulario'], ['whatsapp', 'Pulsan WhatsApp'], ['formulario', 'Envían el formulario'], ['telefono', 'Pulsan el teléfono'], ['correo', 'Pulsan el correo'], ['agenda', 'Guardan tu contacto'], ['herramienta', 'Usan el creador de enlaces']];
const TOUCH = ['whatsapp', 'telefono', 'correo', 'formulario'];
const LONG: Record<string, string> = { '0-10': 'Menos de 10 segundos', '10-30': 'De 10 a 30 segundos', '30-60': 'De 30 s a 1 minuto', '60-180': 'De 1 a 3 minutos', '180+': 'Más de 3 minutos' };
const KIND: Record<string, string> = { movil: 'Móvil', ordenador: 'Ordenador', tableta: 'Tableta' };
const BOTS: Record<string, string> = {
  'OAI-SearchBot': 'Buscador de ChatGPT. Si te lee, puede citarte', 'ChatGPT-User': 'Alguien ha pedido a ChatGPT que abra tu web', GPTBot: 'OpenAI, para entrenar sus modelos', 'Claude-SearchBot': 'Buscador de Claude', 'Claude-User': 'Alguien ha pedido a Claude que abra tu web', ClaudeBot: 'Anthropic, para entrenar sus modelos',
  PerplexityBot: 'Buscador de Perplexity', 'Perplexity-User': 'Alguien ha preguntado a Perplexity', 'MistralAI-User': 'Alguien ha preguntado a Mistral', DuckAssistBot: 'Respuestas con IA de DuckDuckGo', Googlebot: 'Google, para su buscador y sus respuestas con IA', 'Google-InspectionTool': 'Pruebas de Search Console', GoogleOther: 'Google, otros usos',
  Bingbot: 'Bing. También lo usa Copilot', Applebot: 'Apple, para Siri y Spotlight', 'Meta-ExternalAgent': 'Meta, para su IA', Amazonbot: 'Amazon, para Alexa', CCBot: 'Common Crawl, archivo público de la web', DuckDuckBot: 'DuckDuckGo', YandexBot: 'Yandex', Bytespider: 'ByteDance (TikTok)',
};
const land = new Intl.DisplayNames('es', { type: 'region' });
const country = (c: string) => { try { return c === '??' ? 'Sin identificar' : land.of(c) ?? c; } catch { return c; } };

// ——— Pintar ———
function paint(d: Data) {
  const span = (from: string) => { const out: string[] = []; for (let t = Date.parse(`${from}T12:00:00Z`); t <= Date.parse(`${d.hoy}T12:00:00Z`); t += 864e5) out.push(new Date(t).toISOString().slice(0, 10)); return out; };
  const now = d.porDia.filter((r) => r.dia >= d.desde), old = d.porDia.filter((r) => r.dia < d.desde);
  const visits = (a: Data['porDia']) => sum(a, (r) => (r.tipo === 'ver' && !r.dentro ? r.n : 0));
  const v = visits(now), w = sum(now, (r) => (r.tipo === 'ver' ? r.n : 0)), c = sum(now, (r) => (TOUCH.includes(r.tipo) ? r.n : 0)), before = visits(old);
  const dim = (k: string) => d.dims.filter((r) => r.dim === k), ai = d.origenes.filter((r) => r.tipo === 'ver' && AI.includes(r.origen)).sort((a, b) => b.n - a.n);

  $('[data-hero]').textContent = fmt.format(v);
  const gone = $('[data-hero-d]');
  if (!d.inicio) gone.textContent = 'Todavía no hay visitas';
  else if (d.inicio > d.antes || !before) gone.textContent = `Contando desde el ${day(d.inicio, true)}`;
  else if (d.dias === 1) gone.textContent = `Ayer, en todo el día: ${fmt.format(before)}`;
  else { const k = Math.round((v / before - 1) * 100); gone.replaceChildren(h('b', { class: k < 0 ? 'no' : 'si' }, `${k > 0 ? '+' : ''}${k} %`), ` respecto a los ${d.dias} días anteriores`); }
  $('[data-kpi]').replaceChildren(...([['Páginas vistas', fmt.format(w)], ['Páginas por visita', v ? one.format(w / v) : '0'], ['Contactos', fmt.format(c)], ['Visitas que contactan', pct(Math.min(c, v), v)]] as const).map(([t, n]) => h('div', {}, h('dt', {}, t), h('dd', {}, n))));

  // Evolución: por días o, si es hoy, por horas
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')), atHour = hours.map((k) => dim('hora').find((r) => r.valor === k)?.n ?? 0);
  const trend = $('[data-trend]'), title = $('[data-trend-t]'), legend = $('[data-legend]'), asTable = $('[data-trend-tab]');
  if (d.dias === 1) {
    title.textContent = 'Visitas de hoy, por horas';
    legend.replaceChildren();
    columns(trend, hours.map((k, i) => ({ label: `${+k} h`, long: `De ${+k} a ${+k + 1} h`, n: atHour[i]! })), { height: 300, unit: 'visitas', every: innerWidth < 720 ? 4 : 2 });
    asTable.replaceChildren(table([['Hora'], ['Visitas', true]], hours.map((k, i) => [`${+k} h`, fmt.format(atHour[i]!)])));
  } else {
    const days = span(d.inicio && d.inicio > d.desde ? d.inicio : d.desde), by = (f: (r: Data['porDia'][number]) => boolean) => days.map((k) => sum(now.filter((r) => r.dia === k && f(r)), (r) => r.n));
    const series: Serie[] = [{ name: 'Visitas', color: S1, data: by((r) => r.tipo === 'ver' && !r.dentro) }, { name: 'Páginas vistas', color: S2, data: by((r) => r.tipo === 'ver') }];
    title.textContent = 'Día a día';
    legend.replaceChildren(...series.map((q) => h('span', {}, h('i', { style: `background:${q.color}` }), q.name)));
    lines(trend, days.map((k) => day(k)), days.map((k) => day(k, true)), series);
    asTable.replaceChildren(table([['Día'], ['Visitas', true], ['Páginas vistas', true]], days.map((k, i) => [day(k, true), fmt.format(series[0]!.data[i]!), fmt.format(series[1]!.data[i]!)]).reverse()));
  }

  const src = d.origenes.filter((r) => r.tipo === 'ver' && r.origen !== 'interno').sort((a, b) => b.n - a.n);
  $('[data-sources]').replaceChildren(src.length ? bars(src.map((r) => ({ name: FROM[r.origen] ?? r.origen, n: r.n })), v, 9) : empty('Aquí verás si te encuentran en Google, en una IA, en redes o desde otra web.'));
  const aiN = sum(ai, (r) => r.n), read = d.robots.filter((r) => /OAI-SearchBot|ChatGPT-User|Claude-(Search|User)|Perplexity|DuckAssist|Mistral/.test(r.robot));
  const noAi = read.length ? 'Todavía nadie ha entrado desde una IA, pero ya la están leyendo.' : 'Todavía nadie ha entrado desde una IA. Cuando ocurra, aquí verás cuál.';
  $('[data-ai]').replaceChildren(h('p', { class: 'gran' }, fmt.format(aiN)), h('p', {}, `${aiN === 1 ? 'visita' : 'visitas'}, el ${pct(aiN, v)} del total`), ai.length ? bars(ai.map((r) => ({ name: FROM[r.origen]!, n: r.n })), aiN) : empty(noAi), ...(read.length ? [h('h3', { style: 'margin-top:28px' }, 'Asistentes que han leído la web'), bars(read.map((r) => ({ name: r.robot, n: r.n })), sum(read, (r) => r.n), 5)] : []));

  const lands = dim('pais'), zones = dim('region').filter((r) => r.valor.startsWith('ES·')), soon = 'Se empieza a contar con las próximas visitas.';
  $('[data-countries]').replaceChildren(...(lands.length ? [bars(lands.map((r) => ({ name: country(r.valor), n: r.n })), sum(lands, (r) => r.n), 7), ...(zones.length ? [h('h3', { style: 'margin-top:26px' }, 'En España'), bars(zones.map((r) => ({ name: r.valor.slice(3), n: r.n })), sum(zones, (r) => r.n), 5)] : [])] : [empty(soon)]));

  // Retención
  const deep = dim('lectura'), all = sum(deep, (r) => r.n), reach = (k: number, a: { valor: string; n: number }[] = deep) => sum(a, (r) => (+r.valor >= k ? r.n : 0));
  const STEPS: [string, number][] = [['Entran', 0], ['Un cuarto', 25], ['La mitad', 50], ['3 cuartos', 75], ['El final', 100]];
  if (all) columns($('[data-depth]'), STEPS.map(([t, k]) => ({ label: t, long: k ? `Llegan a: ${t.toLowerCase()}` : 'Entran en la página', n: reach(k), text: pct(reach(k), all) })), { values: 'all', max: all, height: 230 });
  else $('[data-depth]').replaceChildren(empty(soon));
  const open = dim('tiempo'), opened = sum(open, (r) => r.n);
  $('[data-time]').replaceChildren(opened ? bars(Object.entries(LONG).map(([k, t]) => ({ name: t, n: open.find((r) => r.valor === k)?.n ?? 0 })), opened) : empty(soon));

  const per = (p: string, k: string) => d.retencion.filter((r) => r.pagina === p && r.dim === k);
  const keep = (p: string) => { const a = per(p, 'lectura'), t = sum(a, (r) => r.n); return t ? pct(reach(75, a), t) : 'Sin datos'; };
  const stay = (p: string) => { const a = per(p, 'tiempo'), t = sum(a, (r) => r.n); return t ? pct(sum(a, (r) => (['30-60', '60-180', '180+'].includes(r.valor) ? r.n : 0)), t) : 'Sin datos'; };
  $('[data-pages]').replaceChildren(d.paginas.length ? table([['Página'], ['Vistas', true], ['Entran por aquí', true], ['Más de 30 s', true], ['Leen 3 cuartos', true], ['Contactos', true]], d.paginas.slice(0, 20).map((p) => [h('a', { href: p.pagina, target: '_blank', rel: 'noopener' }, p.pagina === '/' ? 'Portada' : p.pagina), fmt.format(p.vistas), fmt.format(p.entradas), stay(p.pagina), keep(p.pagina), fmt.format(p.contactos)])) : empty('Cuando entre alguien, aquí verás qué páginas mira.'));

  if (sum(atHour, (n) => n)) columns($('[data-hours]'), hours.map((k, i) => ({ label: `${+k}`, long: `De ${+k} a ${+k + 1} h`, n: atHour[i]! })), { unit: 'visitas', every: 3 });
  else $('[data-hours]').replaceChildren(empty(soon));
  $('[data-devices]').replaceChildren(...([['Aparato', 'aparato'], ['Navegador', 'navegador'], ['Sistema', 'sistema']] as const).map(([t, k]) => { const a = dim(k); return h('div', {}, h('h3', {}, t), a.length ? bars(a.map((r) => ({ name: KIND[r.valor] ?? r.valor, n: r.n })), sum(a, (r) => r.n), 5) : empty(soon)); }));

  $('[data-bots]').replaceChildren(d.robots.length ? table([['Robot'], ['Lecturas', true], ['Páginas', true], ['Última vez', true]], d.robots.slice(0, 14).map((r) => [h('span', {}, r.robot, h('small', {}, BOTS[r.robot] ?? '')), fmt.format(r.n), fmt.format(r.paginas), day(r.ultimo)])) : empty('Aquí aparecerán los robots de Google, Bing, ChatGPT, Claude o Perplexity en cuanto pasen a leer la web.'));
  const of = (k: string) => sum(now, (r) => (r.tipo === k ? r.n : 0));
  const did = DOES.map(([k, t]) => ({ name: t, n: of(k) })).filter((r) => r.n).sort((a, b) => b.n - a.n), loads = of('carga-rapida') + of('carga-media') + of('carga-lenta');
  $('[data-actions]').replaceChildren(did.length ? h('div', {}, bars(did, w), h('p', { class: 'pie' }, 'El porcentaje es sobre las páginas vistas.')) : empty('Aquí verás cuántas personas pulsan WhatsApp, el teléfono o el formulario.'), ...(loads ? [h('h3', { style: 'margin-top:28px' }, 'Velocidad'), h('p', {}, `El ${pct(of('carga-rapida'), loads)} de las veces la página aparece en menos de 2,5 segundos.`)] : []));

  ads(d);
  others(d, span(d.desde));
  checks(d.revisiones);
  stamp(d);
  const note = (b: string, t: string) => h('li', {}, h('b', {}, `${b} `), t);
  $('[data-notes]').replaceChildren(
    note('Visitas.', `Las cuenta la propia web${d.inicio ? ` desde el ${day(d.inicio, true)}` : ''}. Una visita es cada vez que alguien entra desde fuera. No son personas distintas: si la misma persona vuelve, suma otra.`),
    note('Países, aparatos, horas y retención.', d.inicioDetalle ? `Se cuentan desde el ${day(d.inicioDetalle, true)}. El país es aproximado: lo da la red que sirve la web.` : 'Se empiezan a contar con la próxima visita.'),
    note('Retención.', 'Se mide cuando la persona sale de la página o cambia de pestaña. Si después vuelve, ese rato no se suma.'),
    note('Lo que falta.', 'Quien activa «No rastrear» o bloquea los contadores no aparece. Tus propias visitas tampoco, mientras tengas abierto el panel en ese navegador.'),
    note('IA.', 'Solo se ve cuando alguien pulsa un enlace dentro de la IA. Que te mencionen sin enlace no deja rastro aquí.'),
    note('Robots.', 'Se cuentan según cómo se presentan ellos mismos, y alguno puede mentir. Que lean la web no significa que vayan a recomendarla.'),
    note('Anuncios.', 'Solo cuentan quienes entran por el enlace del anuncio. Lo gastado y los clics los da Meta: aquí ves lo que ha traído ese dinero.'),
    note('Tus otros proyectos.', 'Las cifras salen del contador de cada uno y no se miden igual: no las compares entre sí.'));
}
function stamp(d: Data) {
  $('[data-when]').textContent = `Actualizado a las ${new Date(d.leido).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
  $('[data-dot]').className = '';
}

/** Qué ha traído cada anuncio de pago. El dinero gastado lo da Meta; el resultado, las propias aplicaciones. */
function ads(d: Data) {
  const a = d.otros?.anuncios, own = (k: string[]) => sum(d.origenes.filter((r) => r.origen === 'anuncio' && k.includes(r.tipo)), (r) => r.n);
  const n = (v: Row[string] | undefined) => fmt.format(Number(v ?? 0)), some = (v: Row[string] | undefined, one: string, more: string) => `${n(v)} ${Number(v) === 1 ? one : more}`;
  const row = (name: string, tag: string, seen: string, step: string, got: string, what: string) => [h('span', {}, name, h('small', {}, tag)), seen, step, h('span', {}, h('b', {}, got), h('small', {}, what))];
  const app = (name: string, rows: Row[] | null | undefined, line: (r: Row) => Kid[]) => (!rows ? [row(name, 'No se ha podido leer ahora', '…', '', '…', 'registros')] : rows.length ? rows.map(line) : [row(name, 'Sin anuncios en este periodo', '0', '', '0', 'registros')]);
  $('[data-ads]').replaceChildren(table([['Anuncio de'], ['Entran', true], ['Paso previo', true], ['Resultado', true]], [
    ...app('DNI Directos', a?.directos, (r) => row('DNI Directos', String(r.anuncio), 'En Meta', '', n(r.registros), Number(r.pagan) ? `registros, ${n(r.pagan)} de pago` : 'registros')),
    ...app('DNI Growth', a?.growth, (r) => row('DNI Growth', String(r.anuncio), n(r.visitas), some(r.auditorias, 'auditoría', 'auditorías'), n(r.registros), 'registros')),
    row('Ibraguimov Studio', 'Todos sus anuncios', fmt.format(own(['ver'])), `${fmt.format(own(['contacto']))} hasta el contacto`, fmt.format(own(['whatsapp', 'telefono', 'correo', 'formulario', 'agenda'])), 'mensajes, llamadas y citas'),
  ]), h('p', { class: 'pie' }, 'Si un anuncio gasta su parte y su resultado sigue en 0, no se le pone más dinero.'));
}

function others(d: Data, days: string[]) {
  const o = d.otros;
  const card = (name: string, host: string, rows: Row[] | null | undefined, unit: string, extra = '') => {
    const at = new Map((rows ?? []).map((r) => [String(r.dia), Number(r.n)])), g = h('div', { class: 'graf' }), total = sum([...at.values()], (n) => n), step = days.length > 92 ? 7 : 1;
    const el = h('div', {}, h('h3', {}, h('a', { href: `https://${host}`, target: '_blank', rel: 'noopener' }, name)), h('p', { class: 'gran' }, rows ? fmt.format(total) : '…'), h('p', {}, rows ? `${unit}${extra}` : 'No se ha podido leer ahora'), g);
    const draw = () => {
      if (!total) return;
      const items: Column[] = [];
      for (let i = 0; i < days.length; i += step) { const part = days.slice(i, i + step); items.push({ label: '', long: step > 1 ? `Semana del ${day(part[0]!)}` : day(part[0]!, true), n: sum(part, (k) => at.get(k) ?? 0) }); }
      columns(g, items, { height: 120, color: S2, unit });
    };
    return { el, draw };
  };
  const cards = [card('DNI Gym', 'dnigym.com', o?.gym, 'páginas abiertas', o?.gymAltas ? ` y ${fmt.format(o.gymAltas)} ${o.gymAltas === 1 ? 'alta' : 'altas'}` : ''), card('DNI Directos', 'dnidirectos.com', o?.directos, 'páginas vistas'), card('DNI Growth', 'dnigrowth.com', o?.growth, 'auditorías empezadas')];
  $('[data-others]').replaceChildren(...cards.map((c) => c.el));
  cards.forEach((c) => c.draw());
}

// ——— Entrada, periodo y actualización ———
const door = $('[data-door]'), panel = $('[data-panel]'), body = $('[data-body]'), range = $('[data-range]'), notice = $('[data-door-say]');
let days = 30, last: Data | null = null, timer = 0;
async function load(quiet = false) {
  clearTimeout(timer);
  if (!quiet) body.classList.add('lee');
  try {
    const r = await fetch(`/panel/datos?dias=${days}`, { credentials: 'same-origin' });
    if (r.status === 401) { panel.hidden = true; door.hidden = false; return; }
    if (!r.ok) throw new Error(String(r.status));
    const d = await r.json() as Data;
    if (d.dias !== days) return;
    door.hidden = true;
    const primera = panel.hidden;
    if (primera) void reviews();
    panel.hidden = false;
    const bare = (x: Data) => JSON.stringify({ ...x, leido: 0 });
    // Si no ha cambiado nada, no se vuelve a dibujar: las gráficas no parpadean
    if (last && bare(last) === bare(d)) stamp(d);
    else paint(d);
    last = d;
    if (primera) void ruta();
  } catch {
    if (panel.hidden) { door.hidden = false; notice.textContent = 'No hay conexión con el panel. Prueba otra vez en un momento.'; }
    else { $('[data-when]').textContent = 'Sin conexión. Se reintenta solo.'; $('[data-dot]').className = 'no'; }
  } finally {
    body.classList.remove('lee');
  }
  if (!panel.hidden) timer = window.setTimeout(() => void load(true), 60_000);
}
const keyForm = $('[data-key]'), codeForm = $('[data-code]');
let codeId = '';
function ask(id: string) {
  codeId = id; keyForm.hidden = true; codeForm.hidden = false; door.hidden = false;
  notice.textContent = 'Es la primera vez que entras desde este aparato. Te acabo de mandar un código al correo: escríbelo aquí. Dura 10 minutos.';
  $<HTMLInputElement>('#codigo').focus();
}
function back2key(say = 'Escribe tu clave para entrar.') { codeId = ''; codeForm.hidden = true; keyForm.hidden = false; notice.textContent = say; }
async function enter(secret: string) {
  const r = await fetch('/panel/entrar', { method: 'POST', body: secret, credentials: 'same-origin' }).catch(() => null);
  if (r?.status === 202) return ask(((await r.json()) as { codigo: string }).codigo);
  if (r?.ok) return load();
  door.hidden = false;
  notice.textContent = r?.status === 401 ? 'Esa clave no es correcta.' : r?.status === 423 ? 'Demasiados intentos por hoy. Entra con tu archivo de acceso, o prueba mañana.' : r?.status === 503 ? 'No se ha podido mandar el código al correo. Entra con tu archivo de acceso.' : 'No se ha podido comprobar la clave. Espera un minuto y prueba otra vez.';
}
keyForm.addEventListener('submit', (e) => { e.preventDefault(); const i = $<HTMLInputElement>('#clave'), k = i.value.trim(); i.value = ''; void enter(k); });
codeForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const i = $<HTMLInputElement>('#codigo'), codigo = i.value.replace(/\D/g, ''); i.value = '';
  void fetch('/panel/codigo', { method: 'POST', body: JSON.stringify({ id: codeId, codigo }), credentials: 'same-origin' }).then((r) => {
    if (r.ok) { back2key(); return load(); }
    if (r.status === 410) return back2key('Ese código ya no vale: ha caducado o se ha fallado demasiadas veces. Escribe la clave otra vez y te mando otro.');
    notice.textContent = r.status === 401 || r.status === 400 ? 'Ese código no es correcto. Mira el último correo que te ha llegado.' : 'No se ha podido comprobar. Espera un minuto y prueba otra vez.';
  }, () => { notice.textContent = 'Sin conexión. Prueba otra vez en un momento.'; });
});
$('[data-code-back]').addEventListener('click', () => back2key());
$('[data-out]').addEventListener('click', () => void fetch('/panel/salir', { method: 'POST' }).then(() => { panel.hidden = true; door.hidden = false; last = null; clearTimeout(timer); }));
range.addEventListener('click', (e) => {
  const b = (e.target as Element).closest('button');
  if (!b) return;
  days = Number(b.value);
  last = null;
  for (const x of range.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
  void load();
  if (vista() === 'aplicaciones') void ruta();
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !panel.hidden) void load(true); });
let width = innerWidth, wait = 0;
addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; clearTimeout(wait); wait = window.setTimeout(() => { if (last) paint(last); }, 200); });

if (/^(localhost|127\.)/.test(location.hostname)) $('.cima h1').textContent = 'Visitas (datos de prueba)';

// ——— Visitas, aplicaciones, campañas o documentos, según la dirección ———
const negocio = $('[data-negocio]'), apps = $('[data-apps]'), campanas = $('[data-campanas]'), tabs = $('[data-tabs]');
let lista: Promise<typeof import('./negocio/app')> | null = null, deApps: Promise<typeof import('./panel-apps')> | null = null, deCamp: Promise<typeof import('./panel-campanas')> | null = null;
const fuera = () => { panel.hidden = true; door.hidden = false; };
type Vista = 'visitas' | 'aplicaciones' | 'campanas' | 'documentos';
const vista = (): Vista => (/^#(documentos|clientes|mis-datos|guia)\b/.test(location.hash) ? 'documentos' : /^#aplicaciones\b/.test(location.hash) ? 'aplicaciones' : /^#campanas\b/.test(location.hash) ? 'campanas' : 'visitas');
async function ruta() {
  if (panel.hidden) return;
  const v = vista();
  negocio.hidden = v !== 'documentos'; apps.hidden = v !== 'aplicaciones'; campanas.hidden = v !== 'campanas'; body.hidden = v !== 'visitas';
  range.hidden = v === 'documentos' || v === 'campanas'; $('.pan__a').hidden = v !== 'visitas';
  if (v !== 'documentos') document.body.classList.remove('con-hojas', 'con-editor');
  for (const a of tabs.querySelectorAll('a')) a.setAttribute('aria-current', String(a.getAttribute('href') === `#${v}`));
  try {
    if (v === 'visitas') { if (last) paint(last); return; }
    if (v === 'aplicaciones') { deApps ??= import('./panel-apps'); await (await deApps).muestra(apps, days, fuera); return; }
    if (v === 'campanas') { deCamp ??= import('./panel-campanas'); await (await deCamp).muestra(campanas, fuera); return; }
    lista ??= import('./negocio/app').then((m) => { m.monta(negocio, fuera); return m; });
    await (await lista).muestra(location.hash);
  } catch { lista = deApps = deCamp = null; (v === 'aplicaciones' ? apps : v === 'campanas' ? campanas : negocio).textContent = 'No se ha podido abrir. Recarga la página.'; }
}
addEventListener('hashchange', () => void ruta());

// El enlace del archivo de acceso trae la clave detrás de «#», que el navegador nunca envía en la dirección
const given = /^#k=([\w-]{32,})$/.exec(location.hash)?.[1];
if (given) { history.replaceState(null, '', '/panel'); void enter(given); } else void load();
