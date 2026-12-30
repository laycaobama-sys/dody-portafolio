/** Convierte contenido/*.md en páginas completas. Solo se usa al compilar: nada de esto llega al navegador. */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { Marked, type Tokens } from 'marked';
import { PROJECTS, SERVICES, STEPS, type Project } from './content.ts';
import { esc, HELLO, icon } from './html.ts';
import { homePath, lang, LANG, LANGS, t, using, type Lang } from './idiomas.ts';
import { CONTACT, waLink } from './scripts/contact.ts';

export const SITE = (process.env.SITE_URL ?? 'https://ibraguimovstudio.com').replace(/\/$/, '');
/** La misma frase en la web, los datos para buscadores y los perfiles: así Google y las IA reconocen la marca. */
export const ENTITY = 'Ibraguimov Studio es el estudio de Dody Ibraguimov, con base en Madrid, que crea páginas web, aplicaciones a medida, soluciones de inteligencia artificial, posicionamiento SEO, GEO y AEO, vídeo y directos 24 horas para empresas y negocios. Trabaja con precio y plazo por escrito y enseña el avance en un enlace durante el desarrollo.';

export type Kind = 'servicio' | 'caso' | 'guia' | 'legal' | 'pagina' | 'indice' | 'contacto' | 'persona' | 'hola' | 'opinion' | 'video';
export interface Faq { q: string; a: string }
export interface Page {
  path: string; lang: Lang; /** La misma página en español: une las traducciones. */ es: string;
  kind: Kind; name: string; title: string; desc: string; h1: string; lead: string; ask: string;
  /** Fecha de publicación y del último cambio de su texto, con hora y zona. */ published: string; modified: string;
  obj?: string; project?: string; related: string[]; hidden: boolean; body: string; faqs: Faq[];
}

const ROOT = 'contenido';
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : f.name.endsWith('.md') ? [join(dir, f.name)] : []));
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Último cambio de cada archivo según el historial. Si está a medio editar, ahora mismo. */
let dates: Map<string, string> | null = null;
export function modified(file: string): string {
  if (!dates) {
    dates = new Map();
    const git = (...a: string[]) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    try {
      let at = '';
      for (const l of git('-c', 'core.quotepath=off', 'log', '--format=@%cI', '--name-only').split('\n')) { if (l.startsWith('@')) at = l.slice(1); else if (l && !dates.has(l)) dates.set(l, at); }
      for (const l of git('-c', 'core.quotepath=off', 'status', '--porcelain', '-uall').split('\n')) if (l) dates.set(l.slice(3).replace(/^.* -> /, ''), new Date().toISOString().replace(/\.\d+Z$/, '+00:00'));
    } catch { /* sin historial se usa la fecha del archivo */ }
  }
  return dates.get(file.replace(/\\/g, '/')) ?? statSync(file).mtime.toISOString().replace(/\.\d+Z$/, '+00:00');
}
/** Día a las 9 de la mañana en Madrid, con su diferencia horaria. */
const morning = (d: string) => `${d}T09:00:00${new Intl.DateTimeFormat('en', { timeZone: 'Europe/Madrid', timeZoneName: 'longOffset' }).formatToParts(new Date(`${d}T09:00:00Z`)).find((p) => p.type === 'timeZoneName')!.value.slice(3) || '+00:00'}`;

function read(file: string): Page {
  const raw = readFileSync(file, 'utf8').replace(/\r/g, '');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
  if (!m) throw new Error(`${file}: falta la ficha del principio`);
  const f = Object.fromEntries(m[1]!.split('\n').filter(Boolean).map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
  const need = (k: string) => { if (!f[k]) throw new Error(`${file}: falta «${k}»`); return f[k]; };
  const text = fill(m[2]!.trim());
  const [body = '', faq = ''] = text.split(/^## (?:Preguntas frecuentes|FAQ)\n/m);
  const faqs = faq.split(/^### /m).slice(1).map((b) => { const i = b.indexOf('\n'); return { q: b.slice(0, i).trim(), a: b.slice(i + 1).trim() }; });
  const path = `/${file.replace(/\\/g, '/').slice(ROOT.length + 1, -3)}`, published = morning(need('fecha')), changed = modified(file), l = (LANGS.find((k) => path.startsWith(`/${k}/`)) ?? 'es') as Lang;
  return {
    path, lang: l, es: l === 'es' ? path : f.es ?? path, kind: need('tipo') as Kind, name: need('nombre'), title: brand(need('titulo')), desc: fill(need('descripcion')), h1: need('h1'), lead: fill(need('entrada')),
    published, modified: Date.parse(changed) > Date.parse(published) ? changed : published, ask: f.mensaje || using(l, () => t(HELLO)), obj: f.objeto, project: f.proyecto, related: (f.relacionados ?? '').split(',').map((s) => s.trim()).filter(Boolean), hidden: f.oculta === 'si', body: body.trim(), faqs,
  };
}
/** Añade la marca al título cuando cabe en lo que muestra Google. */
const brand = (t: string) => (t.includes(CONTACT.org) || t.length > 40 ? t : `${t} · ${CONTACT.org}`);
/** NIF y domicilio viven en datos-legales.json, que no se sube a GitHub porque el repositorio es público. */
const legal = (k: 'nif' | 'domicilio'): string => {
  if (!existsSync('datos-legales.json')) throw new Error('Falta datos-legales.json: copia datos-legales.ejemplo.json con ese nombre y rellénalo.');
  return JSON.parse(readFileSync('datos-legales.json', 'utf8'))[k];
};
const fill = (s: string) => s.replaceAll('{{nif}}', () => legal('nif')).replaceAll('{{domicilio}}', () => legal('domicilio')).replaceAll('{{email}}', CONTACT.email).replaceAll('{{telefono}}', CONTACT.phone).replaceAll('{{instagram}}', CONTACT.instagram).replaceAll('{{facebook}}', CONTACT.facebook).replaceAll('{{maps}}', CONTACT.maps).replaceAll('{{resena}}', CONTACT.resena).replaceAll('{{web}}', new URL(SITE).host);

let cache: Page[] | null = null;
export const reload = () => { cache = null; dates = null; };
export function pages(): Page[] {
  return (cache ??= files(ROOT).map(read).sort((a, b) => a.path.localeCompare(b.path)));
}
export const find = (path: string) => pages().find((p) => p.path === path);
export const must = (path: string): Page => { const p = find(path); if (!p) throw new Error(`No existe la página ${path}`); return p; };

/** La versión de una página española en el idioma actual, si existe. */
export const inLang = (es: string, l: Lang = lang()) => pages().find((p) => p.lang === l && p.es === es);
/** La mejor versión para quien lee: su idioma, después inglés y, si no hay, español. */
export const best = (es: string) => inLang(es) ?? (lang() === 'es' ? undefined : inLang(es, 'en')) ?? must(es);
/** Dirección de cada traducción de una página. Sin página, la portada. */
export function versions(p?: Page): Partial<Record<Lang, string>> {
  if (!p) return Object.fromEntries(LANGS.map((l) => [l, homePath(l)]));
  return Object.fromEntries(pages().filter((q) => q.es === p.es && !q.hidden).map((q) => [q.lang, q.path]));
}
/** Avisa a buscadores de qué página enseñar en cada idioma. */
export function hreflang(p?: Page): string {
  const v = versions(p);
  if (Object.keys(v).length < 2) return '';
  return [...LANGS.filter((l) => v[l]).map((l) => [l, v[l]!]), ['x-default', v.en ?? v.es!]].map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${u}">`).join('\n');
}

// ——— Markdown ———
const ext = ' target="_blank" rel="noopener"';
function markdown(src: string, top = 2): { html: string; toc: { id: string; text: string }[] } {
  const toc: { id: string; text: string }[] = [];
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading(h: Tokens.Heading) {
        const html = this.parser.parseInline(h.tokens), text = html.replace(/<[^>]+>/g, ''), id = slug(text);
        if (h.depth === top) toc.push({ id, text });
        return `<h${h.depth} id="${id}">${html}</h${h.depth}>\n`;
      },
      link(a: Tokens.Link) {
        const html = this.parser.parseInline(a.tokens), to = a.href.split('#')[0]!;
        if (to.startsWith('/') && !/\.\w+$/.test(to) && !LANGS.some((l) => homePath(l) === to)) must(to);
        return `<a href="${esc(a.href)}"${/^https?:/.test(a.href) ? ext : ''}>${html}</a>`;
      },
      image(m: Tokens.Image) {
        if (!/\.\w+$/.test(m.href)) return shot(m.href.replace('/media/', ''), m.text, '(max-width: 820px) 92vw, 760px');
        const [w, h] = (m.title ?? '1440x900').split('x');
        return `<img src="${m.href}" alt="${esc(m.text)}" width="${w}" height="${h}" loading="lazy" decoding="async">`;
      },
      table(b: Tokens.Table) {
        const cell = (c: Tokens.TableCell, i: number, tag: string) => `<${tag}${tag === 'th' ? ` scope="${i < 0 ? 'row' : 'col'}"` : b.header[i]?.text ? ` data-l="${esc(b.header[i].text)}"` : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        return `<div class="tabla" role="region" tabindex="0" aria-label="${t('Tabla')}: ${esc(b.header.map((c) => c.text).join(', ').replace(/[*_`]/g, ''))}"><table><thead><tr>${b.header.map((c, i) => cell(c, i, 'th')).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => (i ? cell(c, i, 'td') : cell(c, -1, 'th'))).join('')}</tr>`).join('')}</tbody></table></div>\n`;
      },
    },
  });
  return { html: md.parse(src, { async: false }), toc };
}
export const plain = (md: string) => markdown(md).html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/\s+/g, ' ').replace(/ ([.,;:?!)])/g, '$1').trim();
export const dateText = (d: string) => new Date(d).toLocaleDateString(LANG[lang()].tag, { timeZone: 'Europe/Madrid', day: 'numeric', month: 'long', year: 'numeric' });

// ——— Piezas comunes ———
const wa = (text: string, label: string, cls = 'btn btn--cop') => `<a class="${cls}" href="${esc(waLink(text))}"${ext}>${icon('whatsapp')}${label}</a>`;

const flat = (p: Page) => `<a href="${p.path}"${p.lang === lang() ? '' : ` hreflang="${p.lang}"`}>${p.lang === lang() ? p.name : t(must(p.es).name)}</a>`;
const tongues = (p: Page | undefined, cls: string) => { const v = versions(p); return `<${cls} aria-label="${t('Idioma')}">${LANGS.map((l) => `<a href="${v[l] ?? homePath(l)}" hreflang="${l}" lang="${l}"${l === lang() ? ' aria-current="true"' : ''}>${LANG[l].name}</a>`).join('')}</${cls.split(' ')[0]}>`; };

export function header(p?: Page): string {
  const base = p ? homePath(lang()) : '';
  const links = ([['proyectos', 'Proyectos', '/portfolio'], ['servicios', 'Servicios', '/servicios'], ['proceso', 'Cómo trabajo', '/proceso'], ['', 'Precios', '/precios'], ['sobre-mi', 'Sobre mí', '/sobre-mi'], ['contacto', 'Contacto', '/contacto']] as const)
    .flatMap(([id, text, es]) => { const own = inLang(es); return !id && !own ? [] : [[(p || !id) && own ? own.path : `${base}#${id}`, t(text)] as const]; });
  return `<header class="nav" data-nav>
  <div class="nav__in wrap">
    <a class="brand" href="${p ? homePath(lang()) : '#inicio'}" aria-label="Ibraguimov Studio, ${t('inicio')}"><img src="/media/marca-96.webp" alt="" width="96" height="77"><span>Ibraguimov <em>Studio</em></span></a>
    <nav class="nav__links" id="menu" aria-label="${t('Principal')}">${links.map(([h, s]) => `<a href="${h}">${s}</a>`).join('')}${tongues(p, 'div class="nav__len" role="group"')}</nav>
    <details class="idi"><summary aria-label="${t('Cambiar de idioma')}">${icon('globe')}<span>${lang().toUpperCase()}</span></summary>${tongues(p, 'div class="idi__l" role="group"')}</details>
    <a class="btn btn--wa" href="${esc(waLink(t(HELLO)))}"${ext} aria-label="${t('Escribir por WhatsApp')}">${icon('whatsapp')}<span>WhatsApp</span></a>
    <button type="button" class="nav__btn" aria-expanded="false" aria-controls="menu" aria-label="${t('Abrir menú')}"><i></i><i></i></button>
  </div>
</header>`;
}

export function footer(p?: Page): string {
  const col = (title: string, items: string[]) => `<nav aria-label="${t(title)}"><p class="foot__t">${t(title)}</p>${items.join('')}</nav>`;
  const own = (...es: string[]) => es.flatMap((x) => inLang(x) ?? []).map(flat);
  const legal = ['/legal/aviso-legal', '/legal/privacidad', '/legal/cookies', '/legal/condiciones'].map((x) => flat(best(x)));
  return `<footer class="foot">
  <div class="wrap">
    <div class="foot__top">
      <div class="foot__id"><p>${t('Páginas web, aplicaciones, vídeo e inteligencia artificial para empresas y negocios. Desde Madrid, para España y para el resto del mundo.')}</p><p class="foot__c"><a href="tel:${CONTACT.tel}">${icon('phone')}${CONTACT.phone}</a><a href="mailto:${CONTACT.email}">${icon('mail')}${CONTACT.email}</a><a href="${esc(waLink(t(HELLO)))}"${ext}>${icon('whatsapp')}WhatsApp</a><a href="${CONTACT.instagram}"${ext}>${icon('instagram')}Instagram</a><a href="${CONTACT.facebook}"${ext}>${icon('facebook')}Facebook</a><a href="${CONTACT.maps}"${ext}>${icon('google-maps')}Google Maps</a></p></div>
      ${col('Servicios', servicePages().map(flat))}
      ${col('Proyectos', [...casePages().map(flat), ...own('/blog', '/glosario', '/herramientas/enlace-whatsapp')])}
      ${col('El estudio', own('/sobre-mi', '/proceso', '/precios', '/blog/precios-diseno-web-espana-2026', '/faq', '/opiniones', '/video', '/prensa', '/contacto'))}
    </div>
    <p class="foot__big" aria-hidden="true">Ibraguimov <em>Studio</em></p>
    ${tongues(p, 'div class="foot__len" role="group"')}
    <p class="foot__end"><span>© ${new Date().getFullYear()} Dody Ibraguimov · Ibraguimov Studio</span>${legal.join('')}<a href="#contenido">${t('Volver arriba')}</a></p>
  </div>
</footer>`;
}

const ORDER = ['diseno-web', 'aplicaciones-a-medida', 'inteligencia-artificial', 'posicionamiento-seo', 'video-y-redes', 'directos-24-horas', 'hosteleria-y-comercio'];
export const sectorPages = () => pages().filter((p) => p.path.startsWith('/sectores/'));
export const servicePages = () => ORDER.map((s) => best(`/servicios/${s}`));
export const casePages = () => ['dni-growth', 'dni-gym', 'dni-directos', 'corredera-gourmet'].map((s) => best(`/portfolio/${s}`));
const FIRST = ['cuanto-cuesta-una-pagina-web', 'pedidos-y-reservas-por-whatsapp', 'web-o-aplicacion', 'chatbot-para-negocios', 'carta-digital-qr-restaurante', 'directo-24-horas-youtube'].map((s) => `/blog/${s}`);
/** Las guías elegidas primero y las nuevas después, por fecha. */
export const guidePages = () => { const at = (p: Page) => (FIRST.includes(p.path) ? FIRST.indexOf(p.path) : 99); return pages().filter((p) => p.kind === 'guia' && p.lang === lang()).sort((a, b) => at(a) - at(b) || b.published.localeCompare(a.published)); };
export const casePath = (id: string) => best(`/portfolio/${id === 'corredera' ? 'corredera-gourmet' : `dni-${id}`}`).path;

export const shot = (src: string, alt: string, sizes: string, lazy = true) => `<img src="/media/${src}-720.webp" srcset="/media/${src}-720.webp 720w, /media/${src}.webp 1440w" sizes="${sizes}" alt="${esc(alt)}" width="1440" height="900"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>`;

export function faqList(faqs: Faq[]): string {
  return `<div class="faq">${faqs.map((f) => `<details class="faq__i" name="faq"><summary><h3>${f.q}</h3><i aria-hidden="true"></i></summary><div class="faq__a">${markdown(f.a).html}</div></details>`).join('')}</div>`;
}

export function project(id: string): Project {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) throw new Error(`No existe el proyecto ${id}`);
  return p;
}

/** Componentes que se pueden colocar dentro de un texto escribiendo {{nombre}} en una línea. */
export const BLOCKS: Record<string, { html: () => string; md: () => string }> = {
  servicios: {
    html: () => `<ol class="lista3d">${servicePages().map((p, i) => `<li><a href="${p.path}"><img src="/media/3d/${SERVICES[i]!.id}/12.webp" alt="" width="520" height="520" loading="lazy" decoding="async"><div><h2>${p.name}</h2><p>${p.lead}</p><span class="link">${t('Ver en detalle')}${icon('arrow-right')}</span></div></a></li>`).join('')}</ol>`,
    md: () => servicePages().map((p) => `- [${p.name}](${SITE}${p.path}): ${p.desc}`).join('\n'),
  },
  proyectos: {
    html: () => `<ul class="obras">${PROJECTS.map((p) => `<li style="--ac:${p.accent};--tint:${p.tint}"><a href="${casePath(p.id)}"><div class="obras__i">${shot(p.fns[0]!.img, `${t('Panel de')} ${p.name}`, '(max-width: 820px) 92vw, 46vw')}</div><h2>${p.name}</h2><p class="obras__k">${t(p.kind)}</p><p>${t(p.text)}</p></a></li>`).join('')}</ul>`,
    md: () => PROJECTS.map((p) => `- [${p.name}](${SITE}${casePath(p.id)}) (${p.host}): ${t(p.text)}`).join('\n'),
  },
  guias: {
    html: () => `<ul class="guias">${guidePages().map((p) => `<li><a href="${p.path}"><h2>${p.h1}</h2><p>${p.desc}</p><span>${dateText(p.modified)}</span></a></li>`).join('')}</ul>`,
    md: () => guidePages().map((p) => `- [${p.h1}](${SITE}${p.path}): ${p.desc}`).join('\n'),
  },
  pasos: {
    html: () => `<ol class="pasos">${STEPS.map((s, i) => `<li><span aria-hidden="true">${i + 1}</span><h3>${t(s.name)}</h3><p>${t(s.text)}</p></li>`).join('')}</ol>`,
    md: () => STEPS.map((s, i) => `${i + 1}. **${t(s.name)}.** ${t(s.text)}`).join('\n'),
  },
  enlacewa: {
    html: () => `<form class="herr" data-enlace novalidate>
  <div class="field"><label for="h-tel">Tu número de WhatsApp</label><input id="h-tel" name="tel" inputmode="tel" autocomplete="tel" placeholder="612 345 678" aria-describedby="h-err"><p class="err" id="h-err"></p></div>
  <div class="field"><label for="h-msg">Mensaje que aparecerá escrito <span>(opcional)</span></label><textarea id="h-msg" name="msg" rows="3" placeholder="Hola, quiero reservar una mesa para…"></textarea></div>
  <div class="herr__r" aria-live="polite"><div class="herr__q" data-qr><p>Aquí aparecerá tu código QR</p></div><div><p class="herr__t">Tu enlace</p><output class="herr__l" data-link>Escribe tu número para crearlo</output><div class="herr__b"><button type="button" class="btn btn--dark" data-do="copy" disabled>${icon('copy')}Copiar enlace</button><button type="button" class="btn btn--out" data-do="png" disabled>${icon('download')}Descargar QR</button></div></div></div>
  <p class="herr__n">Se crea en tu navegador. Tu número y tu mensaje no se envían ni se guardan en ningún sitio.</p>
</form>`,
    md: () => `Herramienta disponible en ${SITE}/herramientas/enlace-whatsapp`,
  },
};
/** Vídeos propios, con lo que los buscadores necesitan saber de cada uno. */
export interface Clip { id: string; name: string; text: string; file: string; poster: string; w: number; h: number; seconds: number; date: string; page: string }
export const CLIPS: Clip[] = [
  { id: 'estudio', name: 'Ibraguimov Studio: webs, aplicaciones e IA para negocios', text: 'Presentación de Ibraguimov Studio, en Madrid: DNI Growth, DNI Gym, DNI Directos y la tienda de Corredera Gourmet, con sus pantallas reales.', file: '/video/ibraguimov-studio.mp4', poster: '/video/ibraguimov-studio.jpg', w: 1920, h: 1080, seconds: 28, date: '2026-12-15', page: '/video' },
  { id: 'directos', name: 'DNI Directos: el panel para emitir las 24 horas', text: 'Recorrido por el panel de DNI Directos: canales en directo, monitor, programación, miniaturas e historial. Los canales y las cifras son de ejemplo.', file: '/video/dni-directos.mp4', poster: '/media/directos/inicio.webp', w: 1440, h: 900, seconds: 18, date: '2026-12-14', page: '/portfolio/dni-directos' },
];
const player = (c: Clip) => `<figure class="peli"><video controls playsinline preload="none" poster="${c.poster}" width="${c.w}" height="${c.h}" aria-label="${esc(t(c.name))}"><source src="${c.file}" type="video/mp4"></video><figcaption>${t(c.text)}</figcaption></figure>`;
for (const c of CLIPS) BLOCKS[`video${c.id}`] = { html: () => player(c), md: () => `[${t(c.name)}](${SITE}${c.file}): ${t(c.text)}` };

const blocks = (html: string) => html.replace(/<p>\{\{(\w+)\}\}<\/p>/g, (_, k: string) => { const b = BLOCKS[k]; if (!b) throw new Error(`No existe el bloque ${k}`); return b.html(); });

// ——— Plantillas ———
export function trail(p: Page): { name: string; path: string }[] {
  const out = [{ name: t('Inicio'), path: homePath(p.lang) }], up = find(p.path.slice(0, p.path.lastIndexOf('/')));
  if (up) out.push({ name: up.name, path: up.path });
  return [...out, { name: p.name, path: p.path }];
}
const crumbs = (p: Page) => `<nav class="migas" aria-label="${t('Estás en')}"><ol>${trail(p).map((c, i, a) => (i === a.length - 1 ? `<li aria-current="page">${c.name}</li>` : `<li><a href="${c.path}">${c.name}</a></li>`)).join('')}</ol></nav>`;

function head(p: Page): string {
  const cta: Record<string, string> = {
    servicio: `${wa(p.ask, t('Cuéntame tu caso'))}<a class="btn btn--line" href="${best('/precios').path}">${t('Ver precios orientativos')}</a>`,
    pagina: wa(p.ask, t('Escríbeme por WhatsApp')),
    persona: wa(p.ask, t('Hablar conmigo')),
  };
  let media = '', tint = '', go = cta[p.kind] ?? '';
  if (p.obj) media = `<div class="cab__obj" data-obj="${p.obj}"><img src="/media/3d/${p.obj}/12.webp" alt="" width="520" height="520" fetchpriority="high"></div>`;
  if (p.kind === 'caso') {
    const q = project(p.project!), phone = q.phone ?? q.fns.find((f) => f.phone)?.phone;
    tint = ` style="--ac:${q.accent};--tint:${q.tint}"`;
    media = `<div class="cab__cap" data-tilt><div class="cab__p">${shot(q.fns[0]!.img, `${q.name}: ${t(q.fns[0]!.name)}`, '(max-width: 900px) 92vw, 52vw', false)}${phone ? `<img class="cab__m" src="/media/${phone}-240.webp" alt="${q.name} ${t('en el móvil')}" width="240" height="519">` : ''}</div></div>`;
    go = `<a class="btn btn--ac" href="${q.url}"${ext}>${t('Abrir')} ${q.host}${icon('arrow-up-right')}</a>${wa(t(q.ask), t('Quiero algo así'), 'btn btn--line')}`;
  }
  if (p.kind === 'persona') media = `<div class="me__pic cab__yo" data-tilt><div class="me__card"><i class="me__plate"></i><img src="/media/dody/retrato.webp" alt="${t('Retrato de Dody Ibraguimov')}" width="780" height="1012" fetchpriority="high"><p><b>Dody Ibraguimov</b>${t('Fundador de Ibraguimov Studio')}</p></div></div>`;
  const by = p.kind === 'guia' ? `<p class="firma"><img src="/media/dody/cara-96.webp" alt="Dody Ibraguimov" width="96" height="96"><span>${t('Por')} <a href="${best('/sobre-mi').path}" rel="author">Dody Ibraguimov</a><br><time datetime="${p.modified}">${t('Actualizado el')} ${dateText(p.modified)}</time></span></p>` : '';
  return `<section class="cab cab--${p.kind}${media ? ' cab--2' : ''}" id="inicio"${tint}><div class="cab__in wrap"><div class="cab__t">${crumbs(p)}<h1>${p.h1}</h1><p class="cab__l">${p.lead}</p>${by}${go ? `<div class="cab__b">${go}</div>` : ''}</div>${media}</div></section>`;
}

const closing = (p: Page) => `<section class="fin" id="contacto"><div class="wrap fin__in"><h2>${t('Precio y plazo por escrito, antes de empezar.')}</h2><p>${t('Cuéntame qué necesitas o pásame tu web. Te digo qué mejoraría primero y hablas siempre con la persona que hace el trabajo.')}</p><div class="cab__b">${wa(p.ask, t('Escríbeme por WhatsApp'))}<a class="btn btn--line" href="${inLang('/contacto')?.path ?? `${homePath(lang())}#contacto`}">${t('Otras formas de contacto')}</a></div></div></section>`;

function relatedCase(id: string): string {
  const q = project(id);
  return `<section class="rel" style="--ac:${q.accent};--tint:${q.tint}"><div class="wrap rel__in"><div><h2>${id === 'corredera' ? t('Un trabajo real') : t('Lo uso en mi propio producto')}: ${q.name}</h2><p>${t(q.text)}</p><div class="cab__b"><a class="btn btn--ac" href="${casePath(id)}">${t('Ver el proyecto')}</a><a class="link" href="${q.url}"${ext}>${q.host}${icon('arrow-up-right')}</a></div></div><a class="rel__i" href="${casePath(id)}" tabindex="-1" aria-hidden="true">${shot(q.fns[0]!.img, `${t('Panel de')} ${q.name}`, '(max-width: 900px) 92vw, 48vw')}</a></div></section>`;
}

const gallery = (q: Project) => `<section class="fun" style="--ac:${q.accent};--tint:${q.tint}"><div class="wrap"><h2>${t('Pantalla a pantalla')}: ${q.name}</h2><p class="fun__n">${t(q.note)}</p><ul class="fun__l">${q.fns.map((f) => `<li>${shot(f.img, `${q.name}: ${t(f.name)}`, '(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 30vw')}<h3>${t(f.name)}</h3><p>${t(f.text)}</p></li>`).join('')}</ul></div></section>`;

// ——— Opiniones de clientes ———
/** Las opiniones viven en el servidor (worker/resenas.ts) y solo salen las que Dody ha comprobado. Aquí está el hueco y el formulario. */
const opinions = () => best('/opiniones').path;
const waiting = () => `<div class="opi__s" data-opis><p><b>${t('Todavía no hay opiniones publicadas.')}</b> ${t('Este apartado se abrió el 15 de diciembre de 2026 y no voy a rellenarlo con opiniones inventadas. Si has trabajado conmigo, la tuya puede ser la primera.')}</p></div>`;
const RULES: [string, string, string][] = [
  ['badge-check', 'Solo opinan clientes', 'Compruebo cada una antes de publicarla.'],
  ['scale', 'Las malas también salen', 'Ninguna se descarta por su nota.'],
  ['lock-keyhole', 'No se cambia ni una palabra', 'Sale como la escribiste. Yo solo puedo responder debajo.'],
  ['gift', 'Nada a cambio', 'Ni regalos ni descuentos por opinar.'],
];
const rules = () => `<ul class="opi__g">${RULES.map(([i, a, b]) => `<li>${icon(i)}<p><b>${t(a)}</b>${t(b)}</p></li>`).join('')}</ul>`;
const field = (id: string, label: string, more: string, input: string) => `<div class="field"><label for="o-${id}">${t(label)}${more ? ` <span>(${t(more)})</span>` : ''}</label>${input}<p class="err" id="oe-${id}"></p></div>`;
const opinionForm = () => `<form class="form form--opi" novalidate data-opinion>
  <fieldset class="nota"><legend>${t('¿Qué nota me pones?')}</legend><div class="nota__e">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="nota" value="${n}" aria-describedby="oe-nota"><span class="sr">${n} ${t('de')} 5</span>${icon('star')}</label>`).join('')}</div><p class="err" id="oe-nota"></p></fieldset>
  <div class="form__2">${field('nombre', 'Tu nombre', '', '<input id="o-nombre" name="nombre" autocomplete="name" maxlength="60" required aria-describedby="oe-nombre">')}${field('negocio', 'Tu negocio', 'opcional', '<input id="o-negocio" name="negocio" autocomplete="organization" maxlength="80">')}</div>
  ${field('correo', 'Tu correo', 'no se publica, es para comprobar que eres cliente', '<input id="o-correo" name="correo" type="email" inputmode="email" autocomplete="email" maxlength="120" required aria-describedby="oe-correo">')}
  ${field('texto', '¿Qué necesitabas y cómo ha ido?', '', '<textarea id="o-texto" name="texto" rows="5" maxlength="1500" required aria-describedby="oe-texto"></textarea>')}
  <div class="trampa" aria-hidden="true"><label>Web<input name="web" tabindex="-1" autocomplete="off"></label></div>
  <div class="acepto"><label><input type="checkbox" name="acepto" required aria-describedby="oe-acepto"><span>${t('He recibido o usado un trabajo de Ibraguimov Studio en los últimos 30 días y acepto que se publiquen mi nombre, mi negocio, la nota y el texto.')} <a href="${best('/legal/privacidad').path}" target="_blank" rel="noopener">${t('Privacidad')}</a></span></label><p class="err" id="oe-acepto"></p></div>
  <div class="form__go"><button class="btn btn--cop" type="submit">${t('Enviar mi opinión')}</button></div>
  <p class="form__ok" role="status" aria-live="polite" tabindex="-1"></p>
  <p class="form__legal">${t('Escribe lo que pienses, también lo que se pueda mejorar. Puedes pedir que se quite cuando quieras.')} <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p>
</form>`;
/** La sección de la portada: lo que se ha publicado, las reglas y el formulario en una ventana. */
export const reviews = () => `<section class="opi" id="opiniones"><div class="wrap opi__in">
  <div class="opi__a"><h2 data-r>${t('Opiniones de clientes')}</h2><p class="opi__p" data-r>${t('Las escribe quien ha trabajado conmigo, y aquí ves cómo se comprueban.')}</p>${rules()}<p class="opi__b"><a class="btn btn--dark" href="${opinions()}#escribir" data-opi-abre>${icon('message-square-plus')}${t('Dejar mi opinión')}</a><a class="link" href="${opinions()}">${t('Cómo funcionan')}${icon('arrow-right')}</a></p></div>
  ${waiting()}
</div>
<dialog class="opi__d" data-opi-d aria-labelledby="opi-t"><div class="opi__x"><h3 id="opi-t" tabindex="-1" autofocus>${t('Tu opinión')}</h3><button type="button" data-opi-x aria-label="${t('Cerrar')}">${icon('x')}</button></div>${opinionForm()}</dialog></section>`;

const links = (p: Page) => (p.related.length ? `<section class="mas"><div class="wrap"><h2>${t('Sigue por aquí')}</h2><ul>${p.related.map(must).map((r) => `<li><a href="${r.path}"><b>${r.kind === 'guia' ? r.h1 : r.name}</b><span>${r.desc}</span>${icon('arrow-right')}</a></li>`).join('')}</ul></div></section>` : '');

export function render(p: Page): string {
  if (p.kind === 'hola') return hola();
  const { html, toc } = markdown(p.body), body = blocks(html);
  const faq = p.faqs.length ? `<section class="preg" id="preguntas-frecuentes"><div class="wrap preg__in"><h2>${t('Preguntas frecuentes')}</h2>${faqList(p.faqs)}</div></section>` : '';
  if (p.kind === 'opinion') return `${head(p)}<section class="opi opi--pag"><div class="wrap"><h2>${t('Lo que dicen mis clientes')}</h2>${waiting()}</div></section><section class="cuerpo opi__f" id="escribir"><div class="wrap"><h2>${t('Deja tu opinión')}</h2>${rules()}${opinionForm()}</div></section><section class="cuerpo"><div class="wrap cuerpo__1"><div class="prosa">${body}</div></div></section>${faq}${links(p)}${closing(p)}`;
  if (p.kind === 'contacto') return `${head(p)}{{formulario}}${faq}`;
  const wide = p.kind === 'indice' || /class="(obras|lista3d|guias)"/.test(body);
  const index = !wide && toc.length > 2 ? `<nav class="indice" aria-label="${t('En esta página')}"><p>${t('En esta página')}</p><ol>${toc.map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`).join('')}${faq ? `<li><a href="#preguntas-frecuentes">${t('Preguntas frecuentes')}</a></li>` : ''}</ol></nav>` : '';
  const main = body ? `<section class="cuerpo"><div class="wrap ${wide ? 'cuerpo__w' : index ? 'cuerpo__2' : 'cuerpo__1'}">${index}<div class="prosa">${body}</div></div></section>` : '';
  const q = p.project && p.kind === 'caso' ? gallery(project(p.project)) : '';
  const rel = p.project && p.kind !== 'caso' ? relatedCase(p.project) : '';
  return `${head(p)}${main}${q}${rel}${faq}${links(p)}${p.kind === 'legal' ? '' : closing(p)}`;
}

/** Página a la que lleva el QR de la tarjeta: una tarjeta de visita digital. */
function hola(): string {
  return `<section class="hola" id="inicio"><div class="hola__in">
  <img class="hola__f" src="/media/dody/retrato.webp" alt="Dody Ibraguimov" width="780" height="1012" fetchpriority="high">
  <h1>Dody Ibraguimov</h1><p class="hola__r">Fundador de Ibraguimov Studio, en Madrid</p>
  <p class="hola__l">Creo webs, aplicaciones y vídeos para que tu negocio consiga más clientes.</p>
  <div class="hola__b">${wa('Hola Dody, tengo tu tarjeta y quiero contarte mi proyecto.', 'Escríbeme por WhatsApp')}<button type="button" class="btn btn--line" data-vcard>${icon('user-round-plus')}Guardar mi contacto</button></div>
  <div class="hola__d"><a href="tel:${CONTACT.tel}">${icon('phone')}${CONTACT.phone}</a><a href="mailto:${CONTACT.email}">${icon('mail')}${CONTACT.email}</a></div>
  <h2>Qué puedo hacer por ti</h2><ul class="hola__s">${servicePages().map((s, i) => `<li><a href="${s.path}"><img src="/media/3d/${SERVICES[i]!.id}/12.webp" alt="" width="520" height="520" loading="lazy" decoding="async"><span>${s.name}</span></a></li>`).join('')}</ul>
  <h2>Míralo funcionando</h2><ul class="hola__p">${PROJECTS.map((p) => `<li style="--ac:${p.accent}"><a href="${casePath(p.id)}">${shot(p.fns[0]!.img, `Panel de ${p.name}`, '(max-width: 560px) 92vw, 500px')}<b>${p.name}</b><span>${p.kind}</span></a></li>`).join('')}</ul>
  <p class="hola__w"><a class="btn btn--line" href="/">Entrar en la web completa</a></p>
</div></section>`;
}
