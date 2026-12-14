# Ibraguimov Studio

**Web publicada: https://ibraguimovstudio.com**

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
| Páginas de servicios, proyectos, precios, guías y textos legales | `contenido/` (un archivo de texto por página) |
| NIF y domicilio de los textos legales | `datos-legales.json`. No está en GitHub: copia `datos-legales.ejemplo.json` con ese nombre y rellénalo |
| Teléfono, correo y WhatsApp | `src/scripts/contact.ts` |
| Titulares de la portada, «Sobre mí» y contacto | `index.html` |
| Capturas de los paneles | `public/media/<proyecto>/` (1440 × 900, webp) |
| Tarjeta de visita | `tools/cards.mjs`, y después `npm run cards` |

## Órdenes

| Orden | Qué hace |
| --- | --- |
| `npm run check` | Revisa el código, pasa las pruebas y compila en `dist/` |
| `npm run e2e` | Abre la web compilada en Chrome y prueba las 34 páginas: enlaces, botones, formulario, vídeo, menú y 9 tamaños de pantalla |
| `npm run cards` | Genera las tarjetas en `tarjetas/` y comprueba que el QR se lee |
| `npm run render:3d` | Vuelve a crear el monograma y los objetos 3D |
| `npm run share` | Regenera la imagen para compartir de cada página y los fondos (con `npm run dev` en marcha) |
| `npm run images` | Crea las versiones ligeras de las capturas |
| `npm run deploy` | Comprueba todo y publica en Cloudflare |
| `npm run avisar` | Avisa a Bing y otros buscadores de que hay cambios. Después de cada publicación |
| `npm run informe` | Visitas, origen y contactos de los últimos 28 días |
| `npm run ia` | Hoja mensual para ver si ChatGPT, Gemini y otros te mencionan |

Para probar la web ya publicada: `E2E_URL=https://ibraguimovstudio.com npm run e2e`.

El plan para conseguir visitas está en [seo/](seo/STRATEGY.md), y lo que solo puede hacer Dody, en [seo/HUMAN-TASKS.md](seo/HUMAN-TASKS.md).

## Cómo está hecha

- Vite y TypeScript. Las páginas se generan al compilar y se sirven ya hechas desde Cloudflare: sin cookies y sin programas de terceros.
- El único programa en el servidor (`worker/`) suma visitas de forma anónima. `redireccion/` lleva `www` y la dirección antigua al dominio.
- En la portada, las alas se dibujan en 3D en directo al mover el ratón; hasta entonces se ve una imagen idéntica, para que cargue al momento. El resto de objetos 3D son secuencias ya calculadas, para que la página vaya fluida también en móviles y ordenadores modestos.
- Si no hay 3D o la persona prefiere menos movimiento, se muestra una versión fija con todo el contenido.
- El formulario no guarda nada: prepara el mensaje en WhatsApp o en el correo de quien escribe.

El estado de cada parte está en [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md).

## Licencias

Letras Bodoni Moda y Hanken Grotesk: SIL Open Font License (`public/fonts/LICENCIA-OFL.txt`). Iconos: Lucide (ISC) y Simple Icons (CC0). La fotografía, la marca y las capturas pertenecen a Dody Ibraguimov y a sus proyectos.
