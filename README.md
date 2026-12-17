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
| Páginas de servicios, proyectos, precios, guías y textos legales | `contenido/` (un archivo de texto por página; los otros idiomas, en `contenido/en`, `fr`, `de`, `it` y `pt`) |
| Textos de la portada y los botones en otros idiomas | `traducciones/`. Si falta alguno, `npm run build` se para y dice cuál |
| Perfiles en otras webs (LinkedIn, YouTube…) | `contenido/perfiles.json` |
| NIF y domicilio de los textos legales | `datos-legales.json`. No está en GitHub: copia `datos-legales.ejemplo.json` con ese nombre y rellénalo |
| Teléfono, correo y WhatsApp | `src/scripts/contact.ts` |
| Titulares de la portada, «Sobre mí» y contacto | `index.html` |
| Capturas de los paneles | `public/media/<proyecto>/` (1440 × 900, webp) |
| Tarjeta de visita | `tools/cards.mjs`, y después `npm run cards` |

## Órdenes

| Orden | Qué hace |
| --- | --- |
| `npm run check` | Revisa el código, pasa las pruebas y compila en `dist/` |
| `npm run e2e` | Abre la web compilada en Chrome y prueba todas las páginas: enlaces, botones, formularios, opiniones, vídeo, menú y 9 tamaños de pantalla |
| `npm run cards` | Genera las tarjetas en `tarjetas/` y comprueba que el QR se lee |
| `npm run render:3d` | Vuelve a crear el monograma y los objetos 3D |
| `npm run share` | Regenera la imagen para compartir de cada página y los fondos (con `npm run dev` en marcha) |
| `npm run images` | Crea las versiones ligeras de las capturas |
| `npm run deploy` | Comprueba todo y publica en Cloudflare |
| `npm run deploy:otros` | Publica el programa que sirve los archivos para las otras webs |
| `npm run clave` | Crea una clave nueva para el panel y el archivo `panel-acceso.html`. La anterior deja de servir |
| `npx wrangler secret put PANEL_CORTA` | Cambia la clave corta, la que se escribe a mano. Se cierra hasta el día siguiente tras 8 fallos |
| `npm run video` | Vuelve a crear el vídeo de presentación |
| `npm run perfil` | Crea las imágenes para la ficha de Google en `perfil-google/` |
| `npm run avisar` | Avisa a Bing al momento. No hace falta: la revisión diaria lo hace sola |
| `npm run informe` | Visitas, origen y contactos de los últimos 28 días |
| `npm run ia` | Hoja mensual para ver si ChatGPT, Gemini y otros te mencionan |

Para probar la web ya publicada: `E2E_URL=https://ibraguimovstudio.com npm run e2e`.

El plan para conseguir visitas está en [seo/](seo/STRATEGY.md), y lo que solo puede hacer Dody, en [seo/HUMAN-TASKS.md](seo/HUMAN-TASKS.md).

## Panel privado

En https://ibraguimovstudio.com/panel están las visitas, las opiniones por comprobar, la revisión automática y los documentos del negocio. Se entra abriendo `panel-acceso.html` en este ordenador, o con el móvil leyendo su código QR. Ese archivo es la llave: no está en GitHub y no se debe enviar a nadie.

### Documentos

Presupuestos, facturas, recibos, contratos y clientes, en `/panel#documentos`. Se guardan solos mientras se escriben y salen en PDF con el logotipo, con o sin sello y con o sin IVA.

- El número lo pone el servidor al terminar: `F2026-001`, `P2026-001`, `C2026-001` y `R2026-001`. Una factura terminada no se puede cambiar ni borrar, tampoco directamente en la base de datos: se corrige con una rectificativa.
- Los datos de Dody y de sus clientes solo están en la base de datos. En este repositorio no hay ninguno.
- El panel y el servidor usan las mismas cuentas (`src/negocio/cuentas.ts`). Las plantillas están en `src/negocio/textos.ts`.
- No es un programa Verifactu. Para autónomos es obligatorio desde el 6 de octubre de 2028: hay que adaptarlo antes.

## Qué funciona solo

- **Cada madrugada** se comprueba que se abren todas las páginas, que los buscadores pueden leerlas y que las otras cuatro webs responden. Las páginas que han cambiado se comunican a Bing.
- **Correo a Dody** solo si algo falla, cuando se arregla cuando llega una opinión nueva, cuando alguien entra en el panel con la clave corta y cuando cambia la cuenta bancaria de las facturas.
- **Opiniones** que no se publican: se borran sus datos a los 30 días.

## Instagram

El calendario, los textos y las imágenes salen de `contenido/instagram.json`.

| Orden | Qué hace |
| --- | --- |
| `npm run cola` | Enseña el calendario con su día y su hora |
| `npm run instagram` | Dibuja las imágenes en `public/ig/` |
| `npm run reels` | Graba los vídeos, unos cuatro minutos cada uno. `npm run reels whatsapp` graba solo ese |
| `npm run cola archivos` | Comprueba que no falta ninguno. Se ejecuta solo antes de publicar la web |

Para cambiar un texto o una fecha: se edita el archivo, `npm test`, se sube a GitHub y se publica la web. Una tarea en la nube lee la cola desde GitHub, entra cada día a las 20:05, publica como mucho una pieza y comprueba que ha salido. No publica nada que no esté en el archivo ni repite una que ya esté en la cuenta. Si un día falla, lo intenta los tres siguientes. Se para o se cambia en https://claude.ai/code/routines

Los vídeos no están en GitHub porque pesan. Las tomas reales de las aplicaciones están en `pack-instagram/tomas`, solo en el ordenador de Dody.

## Cómo está hecha

- Vite y TypeScript. Las páginas se generan al compilar y se sirven ya hechas desde Cloudflare: sin cookies y sin programas de terceros.
- El programa del servidor (`worker/`) suma visitas de forma anónima, guarda las opiniones, sirve el panel y hace la revisión diaria. Los datos están en Cloudflare D1; las tablas, en `worker/esquema.sql`. `redireccion/` lleva `www` y la dirección antigua al dominio.
- En la portada, las alas se dibujan en 3D en directo al mover el ratón; hasta entonces se ve una imagen idéntica, para que cargue al momento. El resto de objetos 3D son secuencias ya calculadas, para que la página vaya fluida también en móviles y ordenadores modestos.
- Si no hay 3D o la persona prefiere menos movimiento, se muestra una versión fija con todo el contenido.
- El formulario de contacto no guarda nada: prepara el mensaje en WhatsApp o en el correo de quien escribe.
- Las opiniones se guardan como pendientes y solo se publican desde el panel. El texto de un cliente no se puede editar.

El estado de cada parte está en [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md).

## Licencias

Letras Bodoni Moda y Hanken Grotesk: SIL Open Font License (`public/fonts/LICENCIA-OFL.txt`). Iconos: Lucide (ISC) y Simple Icons (CC0). La fotografía, la marca y las capturas pertenecen a Dody Ibraguimov y a sus proyectos.
