import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { icon, PARTS } from './src/html.ts';
import { feed, HOME_FAQ, homeLd, homeMarkdown, homeMeta, llms, llmsFull, meta, pageLd, sitemap, toMarkdown } from './src/esquema.ts';
import { checkMissing, homePath, lang as langNow, LANG, LANGS, reloadBooks, scriptBook, tr, using, type Lang } from './src/idiomas.ts';
import { best, faqList, find, footer, header, inLang, pages, reload, render, reviews, SITE, type Page } from './src/paginas.ts';

// Las mismas cabeceras de seguridad que tendrá publicada, para probarlas aquí
const HEADERS = Object.fromEntries([...readFileSync('public/_headers', 'utf8').split('\n/panel')[0]!.matchAll(/^ {2}([\w-]+): (.+)$/gm)].map((m) => [m[1]!, m[2]!]).filter(([k]) => k !== 'Strict-Transport-Security'));

function symbol(name: string): string {
  const own = resolve(`src/icons/${name}.svg`);
  const file = existsSync(own) ? own : resolve(`node_modules/lucide-static/icons/${name}.svg`);
  const inner = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<title>.*?<\/title>/, '').replace(/^[\s\S]*?<svg[\s\S]*?>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+/g, ' ').trim();
  return `<symbol id="i-${name}" viewBox="0 0 24 24"${existsSync(own) ? ' fill="currentColor" stroke="none"' : ''}>${inner}</symbol>`;
}

const form = /<!--formulario-->([\s\S]*?)<!--\/formulario-->/;
/** Rellena huecos, iconos y datos estructurados en el idioma de la página. */
const finish = (html: string, p?: Page, l: Lang = p?.lang ?? 'es') => using(l, () => fillPage(html, p));
function fillPage(html: string, p?: Page): string {
  // Primero se monta en español lo que es común y se traduce; después se añade lo que ya viene escrito en su idioma
  const parts = (s: string) => { let x = s; for (let i = 0; i < 3; i++) x = x.replace(/\{\{i:([\w-]+)\}\}/g, (_, n: string) => icon(n)).replace(/\{\{(\w+)\}\}/g, (m, k: string) => PARTS[k]?.() ?? m); return tr(x); };
  const extra: Record<string, () => string> = {
    header: () => header(p), footer: () => footer(p), formulario: () => parts(form.exec(readFileSync('index.html', 'utf8'))![1]!), faq: () => faqList(HOME_FAQ()), opiniones: () => reviews(),
    main: () => render(p!), meta: () => meta(p!), clase: () => `pag pag--${p!.kind}`, contactar: () => (['legal', 'hola'].includes(p!.kind) ? inLang('/contacto')?.path ?? `${homePath(p!.lang)}#contacto` : '#contacto'),
  };
  let out = parts(html).replace('<html lang="es">', `<html lang="${LANG[p?.lang ?? langNow()].tag.slice(0, 2)}">`);
  for (let i = 0; i < 3; i++) out = out.replace(/\{\{(\w+)\}\}/g, (m, k: string) => extra[k]?.() ?? m);
  const gap = out.match(/\{\{[^}]+\}\}/);
  if (gap) throw new Error(`Falta contenido para ${gap[0]}`);
  const pick = (re: RegExp) => re.exec(out)?.[1] ?? '', title = pick(/<title>(.*?)<\/title>/), desc = pick(/name="description" content="(.*?)"/);
  out = out.replace('<!--ld-->', () => (p ? pageLd(p) : homeLd(title, desc))).replace('<!--ficha-->', () => homeMeta(title, desc)).replace('<!--textos-->', scriptBook).replace(/ href="(\/(?!\/)[^"#.]*)(#[^"]*)?"(?! hreflang)/g, local).replaceAll('%SITE%', SITE);
  if (p) out = out.replace(`<a href="${p.path}"`, `<a class="on" aria-current="page" href="${p.path}"`);
  const used = [...new Set([...out.matchAll(/<use href="#i-([\w-]+)"/g)].map((m) => m[1]!))];
  return out.replace('<!--sprite-->', () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${used.map(symbol).join('')}</svg>`);
}

/** Cambia un enlace a una página española por el de su versión en el idioma actual. */
function local(m: string, path: string, hash = ''): string {
  if (langNow() === 'es') return m;
  const page = find(path), to = page?.lang === 'es' ? best(path) : page;
  return to ? ` href="${to.path}${to.lang === 'es' ? '' : hash}"${to.lang === langNow() ? '' : ` hreflang="${to.lang}"`}` : m;
}

const ROBOTS = `# Todos los buscadores pueden leer la web
User-agent: *
Allow: /

# Buscadores y asistentes de IA que citan sus fuentes
${['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'DuckAssistBot', 'Bingbot'].map((b) => `User-agent: ${b}`).join('\n')}
Allow: /

# Robots que entrenan modelos. Permitidos para que las IA conozcan la marca
${['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'meta-externalagent', 'CCBot'].map((b) => `User-agent: ${b}`).join('\n')}
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;

/** Direcciones antiguas o alternativas que llevan a la buena, y variantes .html */
const MOVED = `/privacidad /legal/privacidad 301
/privacidad.html /legal/privacidad 301
/aviso-legal /legal/aviso-legal 301
/cookies /legal/cookies 301
/condiciones /legal/condiciones 301
/servicios/paginas-web /servicios/diseno-web 301
/servicios/video-y-redes-sociales /servicios/video-y-redes 301
/proyectos /portfolio 301
/como-trabajo /proceso 301
/preguntas-frecuentes /faq 301
/guias /blog 301
/opinion /opiniones#escribir 301
/resenas /opiniones 301
/reviews /en/reviews 301
/rss /feed.xml 301
/rss.xml /feed.xml 301
/es / 301
/english /en 301
/index.html / 301
/index / 301
`;

function site(): Plugin {
  let out = 'dist';
  return {
    name: 'paginas',
    configResolved(c) { out = c.build.outDir; },
    transformIndexHtml: { order: 'pre', handler: (html, ctx) => (/^\/(interior|panel)/.test(ctx.path) ? html : finish(html)) },
    configureServer(server) {
      server.watcher.add([resolve('contenido'), resolve('traducciones')]);
      server.watcher.on('all', (_, f) => { if (/contenido|traducciones/.test(f)) { reload(); reloadBooks(); server.ws.send({ type: 'full-reload' }); } });
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '/').split(/[?#]/)[0]!.replace(/\/$/, ''), p = find(path), l = LANGS.find((k) => k !== 'es' && path === `/${k}`);
        if (!p && !l) return next();
        server.transformIndexHtml(`/interior${path}`, p ? finish(readFileSync('interior.html', 'utf8'), p) : finish(readFileSync('index.html', 'utf8'), undefined, l)).then((h) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(h); }, next);
      });
    },
    // Al probar la web compilada, una dirección que no existe enseña la misma página que en Cloudflare
    configurePreviewServer(server) {
      return () => { server.middlewares.use((req, res, next) => {
        const f = join(out, decodeURI((req.url ?? '/').split(/[?#]/)[0]!));
        if (existsSync(f) && statSync(f).isFile()) return next();
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(readFileSync(join(out, '404.html')));
      }); };
    },
    // Con los archivos ya compilados se escriben todas las páginas, con su estilo dentro para que se pinten a la primera
    closeBundle() {
      if (!existsSync(join(out, 'interior.html'))) return;
      const save = (f: string, s: string) => { const to = join(out, f); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, s); };
      const inline = (h: string) => h.replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g, (_, f: string) => `<style>${readFileSync(join(out, f), 'utf8').trim()}</style>`).replace(/\n\s*\n/g, '\n');
      const shell = readFileSync(join(out, 'interior.html'), 'utf8');
      const moved = [MOVED];
      for (const p of pages()) {
        save(`${p.path.slice(1)}.html`, inline(finish(shell, p)));
        moved.push(`${p.path}.html ${p.path} 301\n${p.path}/ ${p.path} 301\n`);
        if (!p.hidden) save(`${p.path.slice(1)}.md`, toMarkdown(p));
      }
      // La portada en los demás idiomas usa los mismos programas y estilos que la española
      const done = readFileSync(join(out, 'index.html'), 'utf8'), tags = done.match(/<script type="module"[^>]*src="[^"]+"[^>]*><\/script>|<link rel="(?:modulepreload|stylesheet)"[^>]*>/g)!.join('\n');
      for (const l of LANGS.filter((k) => k !== 'es')) {
        const raw = readFileSync('index.html', 'utf8').replace('<link rel="stylesheet" href="/src/styles/main.css">', () => tags).replace(/<script type="module" src="\/src\/main\.ts"><\/script>\s*/, '');
        save(`${l}.html`, inline(finish(raw, undefined, l)));
        save(`${l}.md`, homeMarkdown(l));
        moved.push(`/${l}.html /${l} 301\n/${l}/ /${l} 301\n`);
      }
      save('index.md', homeMarkdown('es'));
      checkMissing();
      for (const f of ['index.html', '404.html', 'panel.html']) save(f, inline(readFileSync(join(out, f), 'utf8')));
      save('feed.xml', feed());
      save('robots.txt', ROBOTS);
      save('sitemap.xml', sitemap());
      // La regla con comodín va la última: Cloudflare solo admite cien a partir de ella
      save('_redirects', `${moved.join('')}/proyectos/* /portfolio/:splat 301\n`);
      save('llms.txt', llms());
      save('llms-full.txt', llmsFull());
      rmSync(join(out, 'interior.html'));
      // Los estilos ya van dentro de cada página. Solo se queda el archivo que pide algún programa al abrir una sección
      const files = readdirSync(join(out, 'assets')), js = files.filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(out, 'assets', f), 'utf8')).join('\n');
      for (const f of files) if (f.endsWith('.css') && !js.includes(f)) rmSync(join(out, 'assets', f));
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [site()],
  build: { target: 'es2022', cssMinify: true, assetsInlineLimit: 2048, modulePreload: { polyfill: false }, rollupOptions: { input: { index: resolve('index.html'), interior: resolve('interior.html'), perdida: resolve('404.html'), panel: resolve('panel.html') } } },
  server: { port: 5180, strictPort: true },
  preview: { port: 4180, strictPort: true, headers: HEADERS },
});
