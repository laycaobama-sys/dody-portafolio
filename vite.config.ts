import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { icon, jsonld, PARTS } from './src/html.ts';

// Dirección pública de la web, p. ej. SITE_URL=https://ibraguimovstudio.com. Sin ella no se publican canonical ni sitemap.
const SITE = (process.env.SITE_URL ?? '').replace(/\/$/, '');

// Las mismas cabeceras de seguridad que tendrá publicada, para probarlas aquí
const HEADERS = Object.fromEntries([...readFileSync('public/_headers', 'utf8').split('\n/assets')[0]!.matchAll(/^ {2}([\w-]+): (.+)$/gm)].map((m) => [m[1]!, m[2]!]).filter(([k]) => k !== 'Strict-Transport-Security'));

function symbol(name: string): string {
  const own = resolve(`src/icons/${name}.svg`);
  const file = existsSync(own) ? own : resolve(`node_modules/lucide-static/icons/${name}.svg`);
  const inner = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<title>.*?<\/title>/, '').replace(/^[\s\S]*?<svg[\s\S]*?>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+/g, ' ').trim();
  return `<symbol id="i-${name}" viewBox="0 0 24 24"${existsSync(own) ? ' fill="currentColor" stroke="none"' : ''}>${inner}</symbol>`;
}

function page(): Plugin {
  return {
    name: 'pagina',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let out = html.replace(/\{\{i:([\w-]+)\}\}/g, (_, n: string) => icon(n)).replace(/\{\{(\w+)\}\}/g, (m, k: string) => PARTS[k]?.() ?? m);
        out = out.replace('<!--ld-->', `<script type="application/ld+json">${jsonld(SITE)}</script>`);
        out = out.replaceAll('%SITE%', SITE).replace(/<!--site-->([\s\S]*?)<!--\/site-->/g, SITE ? '$1' : '');
        const used = [...new Set([...out.matchAll(/href="#i-([\w-]+)"/g)].map((m) => m[1]!))];
        const missing = out.match(/\{\{[^}]+\}\}/);
        if (missing) throw new Error(`Falta contenido para ${missing[0]}`);
        return out.replace('<!--sprite-->', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${used.map(symbol).join('')}</svg>`);
      },
    },
    generateBundle() {
      const pages = ['/', '/privacidad.html'];
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${SITE ? `\nSitemap: ${SITE}/sitemap.xml\n` : ''}` });
      if (SITE) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n` });
    },
  };
}

export default defineConfig({
  plugins: [page()],
  build: { target: 'es2022', cssMinify: true, assetsInlineLimit: 2048, chunkSizeWarningLimit: 600, rollupOptions: { input: { index: resolve('index.html'), privacidad: resolve('privacidad.html'), 404: resolve('404.html') } } },
  server: { port: 5180, strictPort: true },
  preview: { port: 4180, strictPort: true, headers: HEADERS },
});
