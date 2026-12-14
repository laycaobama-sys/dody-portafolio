# Ibraguimov Studio

**Web publicada: https://ibraguimov-studio.ibraguimova19.workers.dev**

Portafolio de Dody Ibraguimov: sus aplicaciones con el panel real de cada función, los servicios que ofrece y cómo contactar.

![Portada](public/og.jpg)

## Verla en tu ordenador

Necesitas Node.js 22 o superior.

```bash
npm install
npm run dev
```

Se abre en http://localhost:5180

## Cambiar textos, servicios o proyectos

| Qué | Dónde |
| --- | --- |
| Proyectos, funciones, servicios, pasos | `src/content.ts` |
| Teléfono, correo y WhatsApp | `src/scripts/contact.ts` |
| Titulares de la portada, «Sobre mí» y contacto | `index.html` |
| Capturas de los paneles | `public/media/<proyecto>/` (1440 × 900, webp) |
| Tarjeta de visita | `tools/cards.mjs`, y después `npm run cards` |

## Órdenes

| Orden | Qué hace |
| --- | --- |
| `npm run check` | Revisa el código, pasa las pruebas y compila en `dist/` |
| `npm run e2e` | Abre la web compilada en Chrome y prueba botones, formulario, vídeo, menú y 9 tamaños de pantalla |
| `npm run cards` | Genera las tarjetas en `tarjetas/` y comprueba que el QR se lee |
| `npm run render:3d` | Vuelve a crear el monograma y los objetos 3D |
| `npm run share` | Regenera la imagen que sale al compartir el enlace (con `npm run dev` en marcha) |
| `npm run deploy` | Comprueba todo y publica en Cloudflare |

La dirección que usan Google y WhatsApp está en `vite.config.ts`. Al estrenar dominio propio, cámbiala ahí y vuelve a publicar.

Para probar la web ya publicada: `E2E_URL=https://ibraguimov-studio.ibraguimova19.workers.dev npm run e2e`.

## Cómo está hecha

- Vite, TypeScript y three.js. Sin servidor, sin cookies y sin programas de terceros.
- En la portada, las alas se dibujan en 3D en directo. El resto de objetos 3D son secuencias ya calculadas, para que la página vaya fluida también en móviles y ordenadores modestos.
- Si el equipo va justo, la definición de las alas baja sola. Si no hay 3D o la persona prefiere menos movimiento, se muestra una versión fija con todo el contenido.
- El formulario no guarda nada: prepara el mensaje en WhatsApp o en el correo de quien escribe.

El estado de cada parte está en [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md).

## Licencias

Letras Bodoni Moda y Hanken Grotesk: SIL Open Font License (`public/fonts/LICENCIA-OFL.txt`). Iconos: Lucide (ISC) y Simple Icons (CC0). La fotografía, la marca y las capturas pertenecen a Dody Ibraguimov y a sus proyectos.
