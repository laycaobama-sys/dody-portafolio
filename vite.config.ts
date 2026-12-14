import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { icon, PARTS } from './src/html.ts';
import { find, footer, header, HOME_FAQ, faqList, homeLd, llms, llmsFull, meta, pageLd, pages, reload, render, SITE, toMarkdown, type Page } from './src/paginas.ts';

// Las mismas cabeceras de seguridad que tendrá publicada, para probarlas aquí
const HEADERS = Object.fromEntries([...readFileSync('public/_headers', 'utf8').split('\n/*.md')[0]!.matchAll(/^ {2}([\w-]+): (.+)$/gm)].map((m) => [m[1]!, m[2]!]).filter(([k]) => k !== 'Strict-Transport-Security'));

function symbol(name: string): string {
  const own = resolve(`src/icons/${name}.svg`);
  const file = existsSync(own) ? own : resolve(`node_modules/lucide-static/icons/${name}.svg`);
  const inner = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<title>.*?<\/title>/, '').replace(/^[\s\S]*?<svg[\s\S]*?>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+/g, ' ').trim();
  return `<symbol id="i-${name}" viewBox="0 0 24 24"${existsSync(own) ? ' fill="currentColor" stroke="none"' : ''}>${inner}</symbol>`;
}

const form = /<!--formulario-->([\s\S]*?)<!--\/formulario-->/;
/** Rellena huecos, iconos y datos estructurados. */
function finish(html: string, p?: Page): string {
  const extra: Record<string, () => string> = {
    header: () => header(!p), footer, formulario: () => form.exec(readFileSync('index.html', 'utf8'))![1]!, faq: () => faqList(HOME_FAQ()),
    main: () => render(p!), meta: () => meta(p!), clase: () => `pag pag--${p!.kind}`,
  };
  let out = html;
  for (let i = 0; i < 4; i++) out = out.replace(/\{\{i:([\w-]+)\}\}/g, (_, n: string) => icon(n)).replace(/\{\{(\w+)\}\}/g, (m, k: string) => (extra[k] ?? PARTS[k])?.() ?? m);
  const missing = out.match(/\{\{[^}]+\}\}/);
  if (missing) throw new Error(`Falta contenido para ${missing[0]}`);
  const pick = (re: RegExp) => re.exec(out)?.[1] ?? '';
  out = out.replace('<!--ld-->', () => (p ? pageLd(p) : homeLd(pick(/<title>(.*?)<\/title>/), pick(/name="description" content="(.*?)"/)))).replaceAll('%SITE%', SITE);
  if (p) out = out.replace(`<a href="${p.path}"`, `<a class="on" aria-current="page" href="${p.path}"`);
  const used = [...new Set([...out.matchAll(/href="#i-([\w-]+)"/g)].map((m) => m[1]!))];
  return out.replace('<!--sprite-->', () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${used.map(symbol).join('')}</svg>`);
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

function sitemap(): string {
  const home = statSync('index.html').mtime.toISOString().slice(0, 10);
  const all = [{ path: '/', date: home }, ...pages().filter((p) => !p.hidden)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${p.date}</lastmod></url>`).join('\n')}\n</urlset>\n`;
}

/** Direcciones antiguas o alternativas que llevan a la buena, y variantes .html */
const MOVED = `/privacidad /legal/privacidad 301
/privacidad.html /legal/privacidad 301
/aviso-legal /legal/aviso-legal 301
/cookies /legal/cookies 301
/condiciones /legal/condiciones 301
/servicios/paginas-web /servicios/diseno-web 301
/servicios/video-y-redes-sociales /servicios/video-y-redes 301
/proyectos /portfolio 301
/proyectos/* /portfolio/:splat 301
/como-trabajo /proceso 301
/preguntas-frecuentes /faq 301
/guias /blog 301
/index.html / 301
`;

function site(): Plugin {
  let out = 'dist';
  return {
    name: 'paginas',
    configResolved(c) { out = c.build.outDir; },
    transformIndexHtml: { order: 'pre', handler: (html, ctx) => (ctx.path.startsWith('/interior') ? html : finish(html)) },
    configureServer(server) {
      server.watcher.add(resolve('contenido'));
      server.watcher.on('all', (_, f) => { if (f.includes('contenido')) { reload(); server.ws.send({ type: 'full-reload' }); } });
      server.middlewares.use((req, res, next) => {
        const p = find((req.url ?? '/').split(/[?#]/)[0]!.replace(/\/$/, ''));
        if (!p) return next();
        server.transformIndexHtml(`/interior${p.path}`, finish(readFileSync('interior.html', 'utf8'), p)).then((h) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(h); }, next);
      });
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
      for (const f of ['index.html', '404.html']) save(f, inline(readFileSync(join(out, f), 'utf8')));
      save('robots.txt', ROBOTS);
      save('sitemap.xml', sitemap());
      save('_redirects', moved.join(''));
      save('llms.txt', llms());
      save('llms-full.txt', llmsFull());
      rmSync(join(out, 'interior.html'));
      for (const f of readdirSync(join(out, 'assets'))) if (f.endsWith('.css')) rmSync(join(out, 'assets', f));
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [site()],
  build: { target: 'es2022', cssMinify: true, assetsInlineLimit: 2048, modulePreload: { polyfill: false }, rollupOptions: { input: { index: resolve('index.html'), interior: resolve('interior.html'), perdida: resolve('404.html') } } },
  server: { port: 5180, strictPort: true },
  preview: { port: 4180, strictPort: true, headers: HEADERS },
});
