/** Redirección permanente al dominio principal, conservando la ruta y los parámetros. */
const HOME = 'https://ibraguimovstudio.com';
// La única dirección que cambió de nombre desde la primera publicación
const MOVED: Record<string, string> = { '/privacidad': '/legal/privacidad', '/privacidad.html': '/legal/privacidad' };

export default {
  fetch(req: Request): Response {
    const { pathname, search } = new URL(req.url);
    return new Response(null, {
      status: 301,
      headers: { Location: `${HOME}${MOVED[pathname] ?? pathname}${search}`, 'Cache-Control': 'public, max-age=86400', 'Strict-Transport-Security': 'max-age=31536000' },
    });
  },
};
