/** Datos para buscadores y asistentes de IA: ficha de cada página, texto limpio, resúmenes, mapa del sitio y canal de novedades. Solo se usa al compilar. */
import { existsSync, readFileSync } from 'node:fs';
import { PROJECTS, STEPS } from './content.ts';
import { esc } from './html.ts';
import { homePath, lang, LANG, LANGS, t, using, type Lang } from './idiomas.ts';
import { best, BLOCKS, casePages, casePath, CLIPS, ENTITY, guidePages, hreflang, inLang, modified, must, pages, plain, project, sectorPages, servicePages, SITE, trail, versions, type Clip, type Faq, type Page } from './paginas.ts';
import { CONTACT } from './scripts/contact.ts';

const ID = { dody: { '@id': `${SITE}/#dody` }, studio: { '@id': `${SITE}/#studio` }, web: { '@id': `${SITE}/#web` } };
const same = (who: 'persona' | 'estudio') => { const list: string[] = JSON.parse(readFileSync('contenido/perfiles.json', 'utf8'))[who]; return list.length ? { sameAs: list } : {}; };
/** Google confundía la marca con un estudio de arquitectura de nombre parecido. */
const NOT_OTHERS = 'Estudio de páginas web, aplicaciones e inteligencia artificial en Madrid (España), fundado por Dody Ibraguimov. No es un estudio de arquitectura ni de interiorismo.';
const areas = () => [{ '@type': 'City', name: 'Madrid' }, { '@type': 'Country', name: t('España') }, { '@type': 'Place', name: t('Todo el mundo, en remoto') }];

const person = () => ({
  '@type': 'Person', ...ID.dody, name: CONTACT.name, jobTitle: t('Desarrollador web y de aplicaciones'), url: `${SITE}${best('/sobre-mi').path}`, image: `${SITE}/media/dody/retrato.webp`, worksFor: ID.studio,
  knowsAbout: ['Diseño web', 'Desarrollo de aplicaciones a medida', 'Inteligencia artificial', 'Automatización', 'Posicionamiento SEO', 'GEO (optimización para motores generativos)', 'AEO (optimización para motores de respuesta)', 'Vídeo para redes sociales', 'Emisión en directo 24 horas'].map(t), ...same('persona'),
});
const studio = () => ({
  '@type': 'ProfessionalService', ...ID.studio, name: CONTACT.org, alternateName: 'Ibraguimov Studio Madrid', url: `${SITE}/`, logo: `${SITE}/icono-512.png`, image: `${SITE}/og.jpg`, description: t(ENTITY), disambiguatingDescription: t(NOT_OTHERS), hasMap: CONTACT.maps, founder: ID.dody, telephone: CONTACT.tel, email: CONTACT.email,
  address: { '@type': 'PostalAddress', addressLocality: 'Madrid', addressRegion: 'Comunidad de Madrid', addressCountry: 'ES' }, areaServed: areas(),
  hasOfferCatalog: { '@type': 'OfferCatalog', name: t('Servicios'), itemListElement: servicePages().map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', '@id': `${SITE}${p.path}#servicio`, name: p.lang === lang() ? p.name : t(must(p.es).name), url: `${SITE}${p.path}` } })) },
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: CONTACT.tel, email: CONTACT.email, url: `${SITE}${best('/contacto').path}`, availableLanguage: ['es', 'en'] },
  owns: PROJECTS.filter((p) => p.id !== 'corredera').map((p) => ({ '@type': 'WebSite', name: p.name, url: p.url })), ...same('estudio'),
});
const website = () => ({ '@type': 'WebSite', ...ID.web, url: `${SITE}/`, name: CONTACT.org, alternateName: ['Ibraguimov Studio Madrid', 'ibraguimovstudio.com'], inLanguage: LANGS.map((l) => LANG[l].tag), publisher: ID.studio });
const faqLd = (url: string, faqs: Faq[]) => ({ '@type': 'FAQPage', '@id': `${url}#preguntas`, mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) });
const clipLd = (c: Clip) => ({ '@type': 'VideoObject', '@id': `${SITE}${c.page}#video`, name: t(c.name), description: t(c.text), thumbnailUrl: [`${SITE}${c.poster}`], uploadDate: `${c.date}T09:00:00+01:00`, duration: `PT${c.seconds}S`, contentUrl: `${SITE}${c.file}`, width: c.w, height: c.h, inLanguage: 'zxx', publisher: ID.studio, creator: ID.dody });
const work = (id: string) => {
  const p = project(id);
  const base = {
    '@id': `${SITE}${casePath(id)}#proyecto`, name: p.name, url: p.url, description: t(p.text), image: `${SITE}/media/${p.fns[0]!.img}.webp`, creator: ID.dody, publisher: id === 'corredera' ? undefined : ID.studio, inLanguage: id === 'corredera' ? ['es', 'en'] : 'es',
  };
  return id === 'corredera' ? { '@type': ['CreativeWork', 'WebSite'], ...base } : { '@type': 'SoftwareApplication', applicationCategory: { growth: 'BusinessApplication', gym: 'HealthApplication', directos: 'MultimediaApplication' }[id], operatingSystem: 'Web', featureList: p.fns.map((f) => t(f.name)), ...base };
};
const ldTag = (graph: object[]) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

const ASKED = ['¿Cuánto cuesta una página web?', '¿Cuánto tarda en estar lista?', '¿Puedo ver cómo va mi web mientras la haces?', '¿Trabajas solo en Madrid?', '¿Me garantizas salir el primero en Google?', '¿Cómo empezamos?'];
export const HOME_FAQ = (): Faq[] => ASKED.map((q) => {
  const f = must('/faq').faqs.find((x) => x.q === q);
  if (!f) throw new Error(`Falta la pregunta «${q}» en contenido/faq.md`);
  return { q: t(f.q), a: t(f.a) };
});
/** Cuándo cambió por última vez la portada de un idioma. */
export const homeDate = (l: Lang) => ['index.html', 'src/content.ts', 'contenido/faq.md', ...(l === 'es' ? [] : [`traducciones/${l}.json`])].filter((f) => existsSync(f)).map(modified).sort((a, b) => Date.parse(b) - Date.parse(a))[0]!;

export function homeLd(title: string, desc: string): string {
  const url = `${SITE}${homePath(lang())}`;
  return ldTag([person(), studio(), website(), { '@type': 'WebPage', '@id': `${url}#pagina`, url, name: title, description: desc, dateModified: homeDate(lang()), isPartOf: ID.web, about: ID.studio, primaryImageOfPage: `${SITE}/og.jpg`, inLanguage: LANG[lang()].tag }, ...PROJECTS.map((p) => work(p.id)), faqLd(url, HOME_FAQ())]);
}
export function pageLd(p: Page): string {
  const url = `${SITE}${p.path}`, inLanguage = LANG[p.lang].tag;
  const type = { contacto: 'ContactPage', persona: 'ProfilePage', indice: 'CollectionPage' }[p.kind as string] ?? 'WebPage';
  const graph: object[] = [person(), studio(), website(), { '@type': type, '@id': `${url}#pagina`, url, name: p.title, description: p.desc, datePublished: p.published, dateModified: p.modified, isPartOf: ID.web, inLanguage, ...(p.kind === 'persona' ? { dateCreated: p.published, mainEntity: ID.dody } : { about: ID.studio }), breadcrumb: { '@id': `${url}#migas` }, ...(p.es !== p.path && inLang(p.es, 'es') ? { translationOfWork: { '@id': `${SITE}${p.es}#pagina` } } : {}) },
    { '@type': 'BreadcrumbList', '@id': `${url}#migas`, itemListElement: trail(p).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE}${c.path}` })) }];
  if (p.kind === 'servicio') graph.push({ '@type': 'Service', '@id': `${url}#servicio`, name: p.name, serviceType: p.name, description: p.desc, url, provider: ID.studio, areaServed: areas(), audience: { '@type': 'BusinessAudience', audienceType: t('Pequeñas y medianas empresas, autónomos y comercios') } });
  if (p.kind === 'caso') graph.push(work(p.project!));
  if (p.kind === 'guia') graph.push({ '@type': 'Article', '@id': `${url}#articulo`, headline: p.h1, description: p.desc, datePublished: p.published, dateModified: p.modified, author: ID.dody, publisher: ID.studio, image: `${SITE}${og(p)}`, mainEntityOfPage: { '@id': `${url}#pagina` }, inLanguage });
  if (p.es === '/proceso') graph.push({ '@type': 'HowTo', '@id': `${url}#pasos`, name: p.h1, step: STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: t(s.name), text: t(s.text) })) });
  if (p.path === '/glosario') graph.push({ '@type': 'DefinedTermSet', '@id': `${url}#terminos`, name: p.h1, hasDefinedTerm: p.body.split(/^## /m).slice(1).map((b) => { const i = b.indexOf('\n'); return { '@type': 'DefinedTerm', name: b.slice(0, i).trim(), description: plain(b.slice(i + 1).trim().split('\n\n')[0]!), inDefinedTermSet: `${url}#terminos` }; }) });
  if (p.path === '/herramientas/enlace-whatsapp') graph.push({ '@type': 'WebApplication', '@id': `${url}#herramienta`, name: p.h1, url, description: p.desc, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' }, creator: ID.dody });
  if (p.es === '/blog/precios-diseno-web-espana-2026') graph.push({ '@type': 'Dataset', '@id': `${url}#datos`, name: p.h1, description: p.desc, url, creator: ID.studio, datePublished: p.published, temporalCoverage: '2026-12', spatialCoverage: { '@type': 'Country', name: t('España') }, isAccessibleForFree: true, license: 'https://creativecommons.org/licenses/by/4.0/', distribution: { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${SITE}/datos/precios-web-espana-2026.csv` }, variableMeasured: 'Precio de partida publicado, en euros', inLanguage });
  for (const c of CLIPS) if (c.page === p.es) graph.push(clipLd(c));
  if (p.faqs.length) graph.push(faqLd(url, p.faqs));
  return ldTag(graph);
}
export const og = (p: Page) => { const f = `/og/${p.path.slice(1).replace(/\//g, '-')}.jpg`; return existsSync(`public${f}`) ? f : p.lang !== 'es' && existsSync(`public/og/${p.lang}.jpg`) ? `/og/${p.lang}.jpg` : '/og.jpg'; };

const FEED = `<link rel="alternate" type="application/rss+xml" title="Ibraguimov Studio: guías y novedades" href="/feed.xml">`;
const social = (type: string, title: string, desc: string, url: string, image: string) => {
  const others = LANGS.filter((l) => l !== lang());
  return `<meta property="og:type" content="${type}">
<meta property="og:locale" content="${LANG[lang()].og}">
${others.map((l) => `<meta property="og:locale:alternate" content="${LANG[l].og}">`).join('\n')}
<meta property="og:site_name" content="Ibraguimov Studio">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="author" content="${CONTACT.name}">`;
};
export function homeMeta(title: string, desc: string): string {
  const l = lang(), url = `${SITE}${homePath(l)}`;
  return `<link rel="canonical" href="${url}">\n${hreflang()}\n<link rel="alternate" type="text/markdown" href="${l === 'es' ? '/index' : `/${l}`}.md">\n${FEED}\n${social('website', title, desc, url, l !== 'es' && existsSync(`public/og/${l}.jpg`) ? `/og/${l}.jpg` : '/og.jpg')}`;
}
export function meta(p: Page): string {
  const url = `${SITE}${p.path}`;
  return `<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${p.hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n${hreflang(p)}\n<link rel="alternate" type="text/markdown" href="${p.path}.md">\n${FEED}`}
${social(p.kind === 'guia' ? 'article' : 'website', p.h1, p.desc, url, og(p))}${p.kind === 'guia' ? `\n<meta property="article:published_time" content="${p.published}">\n<meta property="article:modified_time" content="${p.modified}">` : ''}`;
}

// ——— Texto limpio para asistentes de IA ———
const foot = (path: string, date: string) => `\n\n---\n\n${t('Fuente')}: ${SITE}${path} · ${t('Actualizado')}: ${date.slice(0, 10)}\n${CONTACT.org} · ${CONTACT.name} · WhatsApp ${CONTACT.phone} · ${CONTACT.email}\n`;
const abs = (s: string) => s.replace(/\]\(\//g, `](${SITE}/`).replace(/^\{\{(\w+)\}\}$/gm, (_, k: string) => BLOCKS[k]?.md() ?? '');
const asked = (faqs: Faq[]) => (faqs.length ? `\n\n## ${t('Preguntas frecuentes')}\n\n${faqs.map((f) => `### ${f.q}\n\n${abs(f.a)}`).join('\n\n')}` : '');
export const toMarkdown = (p: Page): string => using(p.lang, () => {
  const q = p.project ? project(p.project) : null;
  const extra = p.kind === 'caso' && q ? `\n\n## ${t('Funciones')}\n\n${q.fns.map((f) => `- **${t(f.name)}.** ${t(f.text)}`).join('\n')}\n\n${t(q.note)}\n\nWeb: ${q.url}` : '';
  return `# ${p.h1}\n\n> ${p.lead}\n\n${abs(p.body)}${extra}${asked(p.faqs)}${foot(p.path, p.modified)}`;
});
export const homeMarkdown = (l: Lang) => using(l, () => `# Ibraguimov Studio\n\n> ${t(ENTITY)}\n\n## ${t('Servicios')}\n\n${BLOCKS.servicios!.md()}\n\n## ${t('Proyectos')}\n\n${BLOCKS.proyectos!.md()}\n\n## ${t('Cómo trabajo')}\n\n${BLOCKS.pasos!.md()}${asked(HOME_FAQ())}${foot(homePath(l), homeDate(l))}`);

const line = (p: Page) => `- [${p.name}](${SITE}${p.path}.md): ${p.desc}`;
const STUDY = '/blog/precios-diseno-web-espana-2026';
export function llms(): string {
  const rest = ['/sobre-mi', '/proceso', '/precios', '/faq', '/opiniones', '/contacto', '/video', '/prensa', '/glosario', '/herramientas/enlace-whatsapp'].map(must);
  const en = pages().filter((p) => p.lang === 'en' && p.kind !== 'legal' && !p.hidden), more = LANGS.filter((l) => l !== 'es' && l !== 'en');
  return `# Ibraguimov Studio\n\n> ${ENTITY}\n\nContacto: WhatsApp ${CONTACT.phone}, ${CONTACT.email}. Web: ${SITE}\n\nIbraguimov Studio es una marca de Dody Ibraguimov (Madrid, España). Son suyas las aplicaciones ${PROJECTS.filter((p) => p.id !== 'corredera').map((p) => `${p.name} (${p.host})`).join(', ')}.\n\n## Servicios\n\n${servicePages().map(line).join('\n')}\n\n## Por tipo de negocio\n\n${sectorPages().map(line).join('\n')}\n\n## Proyectos\n\n${casePages().map(line).join('\n')}\n\n## El estudio\n\n${rest.map(line).join('\n')}\n\n## Guías y datos propios\n\n${guidePages().sort((a, b) => Number(b.path === STUDY) - Number(a.path === STUDY)).map(line).join('\n')}\n\n## English\n\n- [Home](${SITE}/en.md): ${using('en', () => t(ENTITY))}\n${en.map(line).join('\n')}\n\n## Optional\n\n${more.map((l) => `- [${LANG[l].name}](${SITE}/${l}.md): ${using(l, () => t(ENTITY))}`).join('\n')}\n`;
}
export const llmsFull = () => [homeMarkdown('es'), ...[...servicePages(), ...sectorPages(), ...casePages(), ...['/sobre-mi', '/proceso', '/precios', '/faq'].map(must), ...guidePages()].map(toMarkdown), homeMarkdown('en'), ...pages().filter((p) => p.lang === 'en' && p.kind !== 'legal' && !p.hidden).map(toMarkdown)].join('\n\n');

// ——— Mapa del sitio y canal de novedades ———
const xml = (s: string) => esc(s).replace(/>/g, '&gt;');
export function sitemap(): string {
  const url = (loc: string, date: string, v: Partial<Record<Lang, string>>, clip?: Clip) => `  <url><loc>${SITE}${loc}</loc><lastmod>${date}</lastmod>${Object.keys(v).length > 1 ? [...Object.entries(v), ['x-default', v.en ?? v.es!]].map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${u}"/>`).join('') : ''}${clip ? `<video:video><video:thumbnail_loc>${SITE}${clip.poster}</video:thumbnail_loc><video:title>${xml(clip.name)}</video:title><video:description>${xml(clip.text)}</video:description><video:content_loc>${SITE}${clip.file}</video:content_loc><video:duration>${clip.seconds}</video:duration></video:video>` : ''}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${[...LANGS.map((l) => url(homePath(l), homeDate(l), versions())), ...pages().filter((p) => !p.hidden).map((p) => url(p.path, p.modified, versions(p), CLIPS.find((c) => c.page === p.path)))].join('\n')}\n</urlset>\n`;
}
export function feed(): string {
  const rows = pages().filter((p) => p.lang === 'es' && !p.hidden && ['guia', 'caso', 'video'].includes(p.kind)).sort((a, b) => b.published.localeCompare(a.published) || a.path.localeCompare(b.path));
  const day = (d: string) => new Date(d).toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">\n<channel>\n<title>Ibraguimov Studio: guías y novedades</title>\n<link>${SITE}/blog</link>\n<description>Guías para negocios sobre webs, aplicaciones, inteligencia artificial y vídeo, y proyectos nuevos de Ibraguimov Studio.</description>\n<language>es-ES</language>\n<lastBuildDate>${day(rows.map((p) => p.modified).sort((a, b) => Date.parse(b) - Date.parse(a))[0]!)}</lastBuildDate>\n<atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>\n<image><url>${SITE}/icono-512.png</url><title>Ibraguimov Studio: guías y novedades</title><link>${SITE}/blog</link></image>\n${rows.map((p) => `<item><title>${xml(p.h1)}</title><link>${SITE}${p.path}</link><guid isPermaLink="true">${SITE}${p.path}</guid><pubDate>${day(p.published)}</pubDate><dc:creator>${CONTACT.name}</dc:creator><description>${xml(p.desc)}</description></item>`).join('\n')}\n</channel>\n</rss>\n`;
}
