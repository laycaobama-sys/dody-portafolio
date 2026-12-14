/** Convierte contenido/*.md en páginas completas. Solo se usa al compilar: nada de esto llega al navegador. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Marked, type Tokens } from 'marked';
import { PROJECTS, SERVICES, STEPS, type Project } from './content.ts';
import { esc, icon, PARTS } from './html.ts';
import { CONTACT, waLink } from './scripts/contact.ts';

export const SITE = (process.env.SITE_URL ?? 'https://ibraguimovstudio.com').replace(/\/$/, '');
/** La misma frase en la web, los datos para buscadores y los perfiles: así Google y las IA reconocen la marca. */
export const ENTITY = 'Ibraguimov Studio es el estudio de Dody Ibraguimov, con base en Madrid, que crea páginas web, aplicaciones a medida, soluciones de inteligencia artificial, posicionamiento, vídeo y directos 24 horas para empresas y negocios. Trabaja con precio y plazo por escrito y enseña el avance en un enlace durante el desarrollo.';

type Kind = 'servicio' | 'caso' | 'guia' | 'legal' | 'pagina' | 'indice' | 'contacto' | 'persona' | 'hola';
export interface Faq { q: string; a: string }
export interface Page {
  path: string; kind: Kind; name: string; title: string; desc: string; h1: string; lead: string; date: string; ask: string;
  obj?: string; project?: string; related: string[]; hidden: boolean; body: string; faqs: Faq[];
}

const ROOT = 'contenido';
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : f.name.endsWith('.md') ? [join(dir, f.name)] : []));
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function read(file: string): Page {
  const raw = readFileSync(file, 'utf8').replace(/\r/g, '');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
  if (!m) throw new Error(`${file}: falta la ficha del principio`);
  const f = Object.fromEntries(m[1]!.split('\n').filter(Boolean).map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
  const need = (k: string) => { if (!f[k]) throw new Error(`${file}: falta «${k}»`); return f[k]; };
  const text = fill(m[2]!.trim());
  const [body = '', faq = ''] = text.split(/^## Preguntas frecuentes\n/m);
  const faqs = faq.split(/^### /m).slice(1).map((b) => { const i = b.indexOf('\n'); return { q: b.slice(0, i).trim(), a: b.slice(i + 1).trim() }; });
  return {
    path: `/${file.replace(/\\/g, '/').slice(ROOT.length + 1, -3)}`, kind: need('tipo') as Kind, name: need('nombre'), title: brand(need('titulo')), desc: fill(need('descripcion')), h1: need('h1'), lead: fill(need('entrada')),
    date: need('fecha'), ask: f.mensaje || 'Hola Dody, he visto tu web y quiero contarte mi proyecto.', obj: f.objeto, project: f.proyecto, related: (f.relacionados ?? '').split(',').map((s) => s.trim()).filter(Boolean), hidden: f.oculta === 'si', body: body.trim(), faqs,
  };
}
/** Añade la marca al título cuando cabe en lo que muestra Google. */
const brand = (t: string) => (t.includes(CONTACT.org) || t.length > 40 ? t : `${t} · ${CONTACT.org}`);
/** NIF y domicilio viven en datos-legales.json, que no se sube a GitHub porque el repositorio es público. */
const legal = (k: 'nif' | 'domicilio'): string => {
  if (!existsSync('datos-legales.json')) throw new Error('Falta datos-legales.json: copia datos-legales.ejemplo.json con ese nombre y rellénalo.');
  return JSON.parse(readFileSync('datos-legales.json', 'utf8'))[k];
};
const fill = (s: string) => s.replaceAll('{{nif}}', () => legal('nif')).replaceAll('{{domicilio}}', () => legal('domicilio')).replaceAll('{{email}}', CONTACT.email).replaceAll('{{telefono}}', CONTACT.phone).replaceAll('{{web}}', new URL(SITE).host);

let cache: Page[] | null = null;
export const reload = () => { cache = null; };
export function pages(): Page[] {
  return (cache ??= files(ROOT).map(read).sort((a, b) => a.path.localeCompare(b.path)));
}
export const find = (path: string) => pages().find((p) => p.path === path);
const must = (path: string): Page => { const p = find(path); if (!p) throw new Error(`No existe la página ${path}`); return p; };

// ——— Markdown ———
const ext = ' target="_blank" rel="noopener"';
function markdown(src: string, top = 2): { html: string; toc: { id: string; text: string }[] } {
  const toc: { id: string; text: string }[] = [];
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading(t: Tokens.Heading) {
        const html = this.parser.parseInline(t.tokens), text = html.replace(/<[^>]+>/g, ''), id = slug(text);
        if (t.depth === top) toc.push({ id, text });
        return `<h${t.depth} id="${id}">${html}</h${t.depth}>\n`;
      },
      link(t: Tokens.Link) {
        const html = this.parser.parseInline(t.tokens);
        if (t.href.startsWith('/') && !/\.\w+$/.test(t.href)) must(t.href.split('#')[0]!);
        return `<a href="${esc(t.href)}"${/^https?:/.test(t.href) ? ext : ''}>${html}</a>`;
      },
      image(t: Tokens.Image) {
        if (!/\.\w+$/.test(t.href)) return shot(t.href.replace('/media/', ''), t.text, '(max-width: 820px) 92vw, 760px');
        const [w, h] = (t.title ?? '1440x900').split('x');
        return `<img src="${t.href}" alt="${esc(t.text)}" width="${w}" height="${h}" loading="lazy" decoding="async">`;
      },
      table(t: Tokens.Table) {
        const cell = (c: Tokens.TableCell, i: number, tag: string) => `<${tag}${tag === 'th' ? ` scope="${i < 0 ? 'row' : 'col'}"` : t.header[i]?.text ? ` data-l="${esc(t.header[i].text)}"` : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        return `<div class="tabla" role="region" tabindex="0" aria-label="Tabla: ${esc(t.header.map((c) => c.text).join(', ').replace(/[*_`]/g, ''))}"><table><thead><tr>${t.header.map((c, i) => cell(c, i, 'th')).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => (i ? cell(c, i, 'td') : cell(c, -1, 'th'))).join('')}</tr>`).join('')}</tbody></table></div>\n`;
      },
    },
  });
  return { html: md.parse(src, { async: false }), toc };
}
const plain = (md: string) => markdown(md).html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/\s+/g, ' ').replace(/ ([.,;:?!)])/g, '$1').trim();
const dateText = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

// ——— Piezas comunes ———
const wa = (text: string, label: string, cls = 'btn btn--cop') => `<a class="${cls}" href="${esc(waLink(text))}"${ext}>${icon('whatsapp')}${label}</a>`;

export function header(home: boolean): string {
  const links: [string, string][] = home
    ? [['#proyectos', 'Proyectos'], ['#servicios', 'Servicios'], ['#proceso', 'Cómo trabajo'], ['/precios', 'Precios'], ['#sobre-mi', 'Sobre mí'], ['#contacto', 'Contacto']]
    : [['/portfolio', 'Proyectos'], ['/servicios', 'Servicios'], ['/proceso', 'Cómo trabajo'], ['/precios', 'Precios'], ['/sobre-mi', 'Sobre mí'], ['/contacto', 'Contacto']];
  return `<header class="nav" data-nav>
  <div class="nav__in wrap">
    <a class="brand" href="${home ? '#inicio' : '/'}" aria-label="Ibraguimov Studio, inicio"><img src="/media/marca-96.webp" alt="" width="96" height="77"><span>Ibraguimov <em>Studio</em></span></a>
    <nav class="nav__links" id="menu" aria-label="Principal">${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
    <a class="btn btn--wa" href="{{wa}}"${ext} aria-label="Escribir por WhatsApp">${icon('whatsapp')}<span>WhatsApp</span></a>
    <button type="button" class="nav__btn" aria-expanded="false" aria-controls="menu" aria-label="Abrir menú"><i></i><i></i></button>
  </div>
</header>`;
}

export function footer(): string {
  const col = (title: string, items: string[]) => `<nav aria-label="${title}"><p class="foot__t">${title}</p>${items.join('')}</nav>`;
  const to = (path: string) => { const p = must(path); return `<a href="${p.path}">${p.name}</a>`; };
  return `<footer class="foot">
  <div class="wrap">
    <div class="foot__top">
      <div class="foot__id"><p>Páginas web, aplicaciones, vídeo e inteligencia artificial para empresas y negocios. Desde Madrid para toda España.</p>${PARTS.footcontact!()}</div>
      ${col('Servicios', servicePages().map((p) => to(p.path)))}
      ${col('Proyectos', [...casePages().map((p) => to(p.path)), to('/blog'), to('/glosario'), to('/herramientas/enlace-whatsapp')])}
      ${col('El estudio', ['/sobre-mi', '/proceso', '/precios', '/faq', '/prensa', '/contacto'].map(to))}
    </div>
    <p class="foot__big" aria-hidden="true">Ibraguimov <em>Studio</em></p>
    <p class="foot__end"><span>© ${new Date().getFullYear()} Dody Ibraguimov · Ibraguimov Studio</span>${['/legal/aviso-legal', '/legal/privacidad', '/legal/cookies', '/legal/condiciones'].map(to).join('')}<a href="#contenido">Volver arriba</a></p>
  </div>
</footer>`;
}

const ORDER = ['diseno-web', 'aplicaciones-a-medida', 'inteligencia-artificial', 'posicionamiento-seo', 'video-y-redes', 'directos-24-horas', 'hosteleria-y-comercio'];
export const servicePages = () => ORDER.map((s) => must(`/servicios/${s}`));
export const casePages = () => ['dni-growth', 'dni-gym', 'dni-directos', 'corredera-gourmet'].map((s) => must(`/portfolio/${s}`));
const FIRST = ['cuanto-cuesta-una-pagina-web', 'pedidos-y-reservas-por-whatsapp', 'web-o-aplicacion', 'chatbot-para-negocios', 'carta-digital-qr-restaurante', 'directo-24-horas-youtube'].map((s) => `/blog/${s}`);
/** Las guías elegidas primero y las nuevas después, por fecha. */
export const guidePages = () => { const at = (p: Page) => (FIRST.includes(p.path) ? FIRST.indexOf(p.path) : 99); return pages().filter((p) => p.kind === 'guia').sort((a, b) => at(a) - at(b) || b.date.localeCompare(a.date)); };
export const servicePath = (id: string) => `/servicios/${ORDER[SERVICES.findIndex((s) => s.id === id)]}`;
export const casePath = (id: string) => `/portfolio/${id === 'corredera' ? 'corredera-gourmet' : `dni-${id}`}`;

export const shot = (src: string, alt: string, sizes: string, lazy = true) => `<img src="/media/${src}-720.webp" srcset="/media/${src}-720.webp 720w, /media/${src}.webp 1440w" sizes="${sizes}" alt="${esc(alt)}" width="1440" height="900"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>`;

export function faqList(faqs: Faq[]): string {
  return `<div class="faq">${faqs.map((f) => `<details class="faq__i" name="faq"><summary><h3>${f.q}</h3><i aria-hidden="true"></i></summary><div class="faq__a">${markdown(f.a).html}</div></details>`).join('')}</div>`;
}

function project(id: string): Project {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) throw new Error(`No existe el proyecto ${id}`);
  return p;
}

/** Componentes que se pueden colocar dentro de un texto escribiendo {{nombre}} en una línea. */
const BLOCKS: Record<string, { html: () => string; md: () => string }> = {
  servicios: {
    html: () => `<ol class="lista3d">${servicePages().map((p, i) => `<li><a href="${p.path}"><img src="/media/3d/${SERVICES[i]!.id}/12.webp" alt="" width="520" height="520" loading="lazy" decoding="async"><div><h2>${p.name}</h2><p>${p.lead}</p><span class="link">Ver en detalle${icon('arrow-right')}</span></div></a></li>`).join('')}</ol>`,
    md: () => servicePages().map((p) => `- [${p.name}](${SITE}${p.path}): ${p.desc}`).join('\n'),
  },
  proyectos: {
    html: () => `<ul class="obras">${PROJECTS.map((p) => `<li style="--ac:${p.accent};--tint:${p.tint}"><a href="${casePath(p.id)}"><div class="obras__i">${shot(p.fns[0]!.img, `Panel de ${p.name}`, '(max-width: 820px) 92vw, 46vw')}</div><h2>${p.name}</h2><p class="obras__k">${p.kind}</p><p>${p.text}</p></a></li>`).join('')}</ul>`,
    md: () => PROJECTS.map((p) => `- [${p.name}](${SITE}${casePath(p.id)}) (${p.host}): ${p.text}`).join('\n'),
  },
  guias: {
    html: () => `<ul class="guias">${guidePages().map((p) => `<li><a href="${p.path}"><h2>${p.h1}</h2><p>${p.desc}</p><span>${dateText(p.date)}</span></a></li>`).join('')}</ul>`,
    md: () => guidePages().map((p) => `- [${p.h1}](${SITE}${p.path}): ${p.desc}`).join('\n'),
  },
  pasos: {
    html: () => `<ol class="pasos">${STEPS.map((s, i) => `<li><span aria-hidden="true">${i + 1}</span><h3>${s.name}</h3><p>${s.text}</p></li>`).join('')}</ol>`,
    md: () => STEPS.map((s, i) => `${i + 1}. **${s.name}.** ${s.text}`).join('\n'),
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
const blocks = (html: string) => html.replace(/<p>\{\{(\w+)\}\}<\/p>/g, (_, k: string) => { const b = BLOCKS[k]; if (!b) throw new Error(`No existe el bloque ${k}`); return b.html(); });

// ——— Plantillas ———
export function trail(p: Page): { name: string; path: string }[] {
  const out = [{ name: 'Inicio', path: '/' }], parts = p.path.split('/').filter(Boolean);
  if (parts.length > 1) { const up = find(`/${parts[0]}`); if (up) out.push({ name: up.name, path: up.path }); }
  return [...out, { name: p.name, path: p.path }];
}
const crumbs = (p: Page) => `<nav class="migas" aria-label="Estás en"><ol>${trail(p).map((c, i, a) => (i === a.length - 1 ? `<li aria-current="page">${c.name}</li>` : `<li><a href="${c.path}">${c.name}</a></li>`)).join('')}</ol></nav>`;

function head(p: Page): string {
  const cta: Record<string, string> = {
    servicio: `${wa(p.ask, 'Cuéntame tu caso')}<a class="btn btn--line" href="/precios">Ver precios orientativos</a>`,
    pagina: wa(p.ask, 'Escríbeme por WhatsApp'),
    persona: wa(p.ask, 'Hablar conmigo'),
  };
  let media = '', tint = '', go = cta[p.kind] ?? '';
  if (p.obj) media = `<div class="cab__obj" data-obj="${p.obj}"><img src="/media/3d/${p.obj}/12.webp" alt="" width="520" height="520" fetchpriority="high"></div>`;
  if (p.kind === 'caso') {
    const q = project(p.project!), phone = q.phone ?? q.fns.find((f) => f.phone)?.phone;
    tint = ` style="--ac:${q.accent};--tint:${q.tint}"`;
    media = `<div class="cab__cap" data-tilt><div class="cab__p">${shot(q.fns[0]!.img, `${q.name}: ${q.fns[0]!.name}`, '(max-width: 900px) 92vw, 52vw', false)}${phone ? `<img class="cab__m" src="/media/${phone}-240.webp" alt="${q.name} en el móvil" width="240" height="519">` : ''}</div></div>`;
    go = `<a class="btn btn--ac" href="${q.url}"${ext}>Abrir ${q.host}${icon('arrow-up-right')}</a>${wa(q.ask, 'Quiero algo así', 'btn btn--line')}`;
  }
  if (p.kind === 'persona') media = `<div class="me__pic cab__yo" data-tilt><div class="me__card"><i class="me__plate"></i><img src="/media/dody/retrato.webp" alt="Retrato de Dody Ibraguimov" width="780" height="1012" fetchpriority="high"><p><b>Dody Ibraguimov</b>Fundador de Ibraguimov Studio</p></div></div>`;
  const by = p.kind === 'guia' ? `<p class="firma"><img src="/media/dody/cara-96.webp" alt="" width="96" height="96"><span>Por <a href="/sobre-mi" rel="author">Dody Ibraguimov</a><br><time datetime="${p.date}">Actualizado el ${dateText(p.date)}</time></span></p>` : '';
  return `<section class="cab cab--${p.kind}${media ? ' cab--2' : ''}" id="inicio"${tint}><div class="cab__in wrap"><div class="cab__t">${crumbs(p)}<h1>${p.h1}</h1><p class="cab__l">${p.lead}</p>${by}${go ? `<div class="cab__b">${go}</div>` : ''}</div>${media}</div></section>`;
}

const closing = (p: Page) => `<section class="fin" id="contacto"><div class="wrap fin__in"><h2>Precio y plazo por escrito, antes de empezar.</h2><p>Cuéntame qué necesitas o pásame tu web. Te digo qué mejoraría primero y hablas siempre con la persona que hace el trabajo.</p><div class="cab__b">${wa(p.ask, 'Escríbeme por WhatsApp')}<a class="btn btn--line" href="/contacto">Otras formas de contacto</a></div></div></section>`;

function relatedCase(id: string): string {
  const q = project(id);
  return `<section class="rel" style="--ac:${q.accent};--tint:${q.tint}"><div class="wrap rel__in"><div><h2>${id === 'corredera' ? 'Un trabajo real' : 'Lo uso en mi propio producto'}: ${q.name}</h2><p>${q.text}</p><div class="cab__b"><a class="btn btn--ac" href="${casePath(id)}">Ver el proyecto</a><a class="link" href="${q.url}"${ext}>${q.host}${icon('arrow-up-right')}</a></div></div><a class="rel__i" href="${casePath(id)}" tabindex="-1" aria-hidden="true">${shot(q.fns[0]!.img, '', '(max-width: 900px) 92vw, 48vw')}</a></div></section>`;
}

const gallery = (q: Project) => `<section class="fun" style="--ac:${q.accent};--tint:${q.tint}"><div class="wrap"><h2>Lo que hace ${q.name}, pantalla a pantalla</h2><p class="fun__n">${q.note}</p><ul class="fun__l">${q.fns.map((f) => `<li>${shot(f.img, `${q.name}: ${f.name}`, '(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 30vw')}<h3>${f.name}</h3><p>${f.text}</p></li>`).join('')}</ul></div></section>`;

const links = (p: Page) => (p.related.length ? `<section class="mas"><div class="wrap"><h2>Sigue por aquí</h2><ul>${p.related.map(must).map((r) => `<li><a href="${r.path}"><b>${r.kind === 'guia' ? r.h1 : r.name}</b><span>${r.desc}</span>${icon('arrow-right')}</a></li>`).join('')}</ul></div></section>` : '');

export function render(p: Page): string {
  if (p.kind === 'hola') return hola();
  const { html, toc } = markdown(p.body), body = blocks(html);
  const faq = p.faqs.length ? `<section class="preg" id="preguntas-frecuentes"><div class="wrap preg__in"><h2>Preguntas frecuentes</h2>${faqList(p.faqs)}</div></section>` : '';
  if (p.kind === 'contacto') return `${head(p)}{{formulario}}${faq}`;
  const wide = p.kind === 'indice' || /class="(obras|lista3d|guias)"/.test(body);
  const index = !wide && toc.length > 2 ? `<nav class="indice" aria-label="En esta página"><p>En esta página</p><ol>${toc.map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`).join('')}${faq ? '<li><a href="#preguntas-frecuentes">Preguntas frecuentes</a></li>' : ''}</ol></nav>` : '';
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

// ——— Datos para buscadores e IA ———
const person = { '@type': 'Person', '@id': `${SITE}/#dody`, name: CONTACT.name, jobTitle: 'Desarrollador web y de aplicaciones', url: `${SITE}/sobre-mi`, image: `${SITE}/media/dody/retrato.webp`, worksFor: { '@id': `${SITE}/#studio` }, knowsAbout: ['Diseño web', 'Desarrollo de aplicaciones a medida', 'Inteligencia artificial', 'Automatización', 'Posicionamiento SEO', 'Vídeo para redes sociales', 'Emisión en directo 24 horas'] };
// TODO: cuando Dody confirme sus perfiles (LinkedIn, GitHub, Instagram…), añadir aquí sameAs: ['https://…']
const studio = () => ({
  '@type': 'ProfessionalService', '@id': `${SITE}/#studio`, name: CONTACT.org, url: `${SITE}/`, logo: `${SITE}/icono-512.png`, image: `${SITE}/og.jpg`, description: ENTITY, founder: { '@id': `${SITE}/#dody` }, telephone: CONTACT.tel, email: CONTACT.email,
  address: { '@type': 'PostalAddress', addressLocality: 'Madrid', addressRegion: 'Comunidad de Madrid', addressCountry: 'ES' }, areaServed: [{ '@type': 'City', name: 'Madrid' }, { '@type': 'Country', name: 'España' }], knowsLanguage: ['es'],
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Servicios de Ibraguimov Studio', itemListElement: servicePages().map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', '@id': `${SITE}${p.path}#servicio`, name: p.name, url: `${SITE}${p.path}` } })) },
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: CONTACT.tel, email: CONTACT.email, url: `${SITE}/contacto`, availableLanguage: ['Spanish'] },
});
const website = { '@type': 'WebSite', '@id': `${SITE}/#web`, url: `${SITE}/`, name: CONTACT.org, inLanguage: 'es-ES', publisher: { '@id': `${SITE}/#studio` } };
const faqLd = (url: string, faqs: Faq[]) => ({ '@type': 'FAQPage', '@id': `${url}#preguntas`, mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) });
const work = (id: string) => {
  const p = project(id), base = { '@id': `${SITE}${casePath(id)}#proyecto`, name: p.name, url: p.url, description: p.text, image: `${SITE}/media/${p.fns[0]!.img}.webp`, creator: { '@id': `${SITE}/#dody` }, inLanguage: id === 'corredera' ? ['es', 'en'] : 'es' };
  return id === 'corredera' ? { '@type': 'CreativeWork', ...base } : { '@type': 'SoftwareApplication', applicationCategory: { growth: 'BusinessApplication', gym: 'HealthApplication', directos: 'MultimediaApplication' }[id], operatingSystem: 'Web', featureList: p.fns.map((f) => f.name), ...base };
};
const ldTag = (graph: object[]) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

export const HOME_FAQ = () => ['¿Cuánto cuesta una página web?', '¿Cuánto tarda en estar lista?', '¿Puedo ver cómo va mi web mientras la haces?', '¿Trabajas solo en Madrid?', '¿Me garantizas salir el primero en Google?', '¿Cómo empezamos?'].map((q) => {
  const f = must('/faq').faqs.find((x) => x.q === q);
  if (!f) throw new Error(`Falta la pregunta «${q}» en contenido/faq.md`);
  return f;
});
export function homeLd(title: string, desc: string): string {
  return ldTag([person, studio(), website, { '@type': 'WebPage', '@id': `${SITE}/#pagina`, url: `${SITE}/`, name: title, description: desc, isPartOf: { '@id': website['@id'] }, about: { '@id': `${SITE}/#studio` }, inLanguage: 'es-ES' }, ...PROJECTS.map((p) => work(p.id)), faqLd(`${SITE}/`, HOME_FAQ())]);
}
export function pageLd(p: Page): string {
  const url = `${SITE}${p.path}`, ids = { isPartOf: { '@id': website['@id'] }, inLanguage: 'es-ES' }, me = { '@id': `${SITE}/#dody` };
  const type = { contacto: 'ContactPage', persona: 'ProfilePage', indice: 'CollectionPage' }[p.kind as string] ?? (p.path === '/sobre-mi' ? 'AboutPage' : 'WebPage');
  const graph: object[] = [person, studio(), website, { '@type': type, '@id': `${url}#pagina`, url, name: p.title, description: p.desc, dateModified: p.date, ...ids, ...(p.kind === 'persona' ? { mainEntity: me } : { about: { '@id': `${SITE}/#studio` } }), breadcrumb: { '@id': `${url}#migas` } },
    { '@type': 'BreadcrumbList', '@id': `${url}#migas`, itemListElement: trail(p).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE}${c.path}` })) }];
  if (p.kind === 'servicio') graph.push({ '@type': 'Service', '@id': `${url}#servicio`, name: p.name, serviceType: p.name, description: p.desc, url, provider: { '@id': `${SITE}/#studio` }, areaServed: [{ '@type': 'City', name: 'Madrid' }, { '@type': 'Country', name: 'España' }], audience: { '@type': 'BusinessAudience', audienceType: 'Pequeñas y medianas empresas, autónomos y comercios' } });
  if (p.kind === 'caso') graph.push(work(p.project!));
  if (p.kind === 'guia') graph.push({ '@type': 'Article', '@id': `${url}#articulo`, headline: p.h1, description: p.desc, datePublished: p.date, dateModified: p.date, author: me, publisher: { '@id': `${SITE}/#studio` }, image: `${SITE}${og(p)}`, mainEntityOfPage: { '@id': `${url}#pagina` }, inLanguage: 'es-ES' });
  if (p.path === '/proceso') graph.push({ '@type': 'HowTo', '@id': `${url}#pasos`, name: 'Cómo encargar una web o una aplicación a Ibraguimov Studio', step: STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.name, text: s.text })) });
  if (p.path === '/glosario') graph.push({ '@type': 'DefinedTermSet', '@id': `${url}#terminos`, name: p.h1, hasDefinedTerm: p.body.split(/^## /m).slice(1).map((b) => { const i = b.indexOf('\n'); return { '@type': 'DefinedTerm', name: b.slice(0, i).trim(), description: plain(b.slice(i + 1).trim().split('\n\n')[0]!), inDefinedTermSet: `${url}#terminos` }; }) });
  if (p.path === '/herramientas/enlace-whatsapp') graph.push({ '@type': 'WebApplication', '@id': `${url}#herramienta`, name: p.h1, url, description: p.desc, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' }, creator: me });
  if (p.faqs.length) graph.push(faqLd(url, p.faqs));
  return ldTag(graph);
}
export const og = (p: Page) => { const f = `/og/${p.path.slice(1).replace(/\//g, '-')}.jpg`; return existsSync(`public${f}`) ? f : '/og.jpg'; };

export function meta(p: Page): string {
  const url = `${SITE}${p.path}`;
  return `<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${p.hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n<link rel="alternate" type="text/markdown" href="${p.path}.md">`}
<meta property="og:type" content="${p.kind === 'guia' ? 'article' : 'website'}">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="Ibraguimov Studio">
<meta property="og:title" content="${esc(p.h1)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${og(p)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`;
}

/** Versión en texto limpio de cada página, para asistentes de IA. */
export function toMarkdown(p: Page): string {
  const abs = (s: string) => s.replace(/\]\(\//g, `](${SITE}/`).replace(/^\{\{(\w+)\}\}$/gm, (_, k: string) => BLOCKS[k]?.md() ?? '');
  const q = p.project ? project(p.project) : null;
  const extra = p.kind === 'caso' && q ? `\n\n## Funciones\n\n${q.fns.map((f) => `- **${f.name}.** ${f.text}`).join('\n')}\n\n${q.note}\n\nWeb: ${q.url}` : '';
  const faq = p.faqs.length ? `\n\n## Preguntas frecuentes\n\n${p.faqs.map((f) => `### ${f.q}\n\n${abs(f.a)}`).join('\n\n')}` : '';
  return `# ${p.h1}\n\n> ${p.lead}\n\n${abs(p.body)}${extra}${faq}\n\n---\n\nFuente: ${SITE}${p.path} · Actualizado: ${p.date}\n${CONTACT.org} · ${CONTACT.name} · WhatsApp ${CONTACT.phone} · ${CONTACT.email}\n`;
}
const line = (p: Page) => `- [${p.name}](${SITE}${p.path}.md): ${p.desc}`;
export function llms(): string {
  const rest = ['/sobre-mi', '/proceso', '/precios', '/faq', '/contacto', '/prensa', '/glosario', '/herramientas/enlace-whatsapp'].map(must);
  return `# Ibraguimov Studio\n\n> ${ENTITY}\n\nContacto: WhatsApp ${CONTACT.phone}, ${CONTACT.email}. Web: ${SITE}\n\n## Servicios\n\n${servicePages().map(line).join('\n')}\n\n## Proyectos\n\n${casePages().map(line).join('\n')}\n\n## El estudio\n\n${rest.map(line).join('\n')}\n\n## Guías\n\n${guidePages().map(line).join('\n')}\n`;
}
export const llmsFull = () => [...servicePages(), ...casePages(), ...['/sobre-mi', '/proceso', '/precios', '/faq'].map(must), ...guidePages()].map(toMarkdown).join('\n\n');
