# Auditoría · 14 de diciembre de 2026

## Antes y después

| | Antes | Ahora | Cómo se midió |
| --- | --- | --- | --- |
| Rendimiento en móvil | 46 | **100** | Lighthouse: antes en el equipo de Dody, ahora en PageSpeed Insights de Google |
| Aparece lo principal (LCP) | 4,9 s | **1,7 s** | Igual |
| Página bloqueada (TBT) | 4.190 ms | **0 ms** | Igual |
| Peso de la portada en móvil | 2.173 KB | **341 KB** | Lighthouse en el mismo equipo las dos veces |
| Accesibilidad | 97 | **100** | Igual que el rendimiento |
| Buenas prácticas y SEO | 100 y 100 | 100 y 100 | Igual |
| Páginas que Google puede mostrar | 2 | **33** | Mapa del sitio |

Ojo con la comparación: el equipo de Dody es lento y baja la nota. En ese mismo equipo la portada pasó de 46 a 71. El informe de Google de la versión final, con 100 en las cuatro notas en móvil y en ordenador: https://pagespeed.web.dev/analysis/https-ibraguimovstudio-com/o2oigqvmppz8aw7kk9nd10

## Qué fallaba, por prioridad

| Prioridad | Problema | Estado |
| --- | --- | --- |
| Urgente | Sin aviso legal, cookies ni condiciones, y con una privacidad incompleta | Corregido: cuatro textos, casilla e información básica en el formulario |
| Urgente | Dirección prestada (`workers.dev`) | Corregido: dominio propio y redirección permanente desde la antigua |
| Alta | Una sola página para siete servicios distintos | Corregido: una página por servicio, proyecto y guía |
| Alta | Sin datos estructurados | Corregido en las 33 páginas |
| Alta | Carga lenta: programa 3D de 132 KB y portada de 2,1 MB | Corregido: 3D propio de 2 KB que arranca al mover el ratón, imágenes a medida de cada pantalla y secciones que se calculan al acercarse |
| Alta | El vídeo de DNI Directos podía no arrancar en iPhone: Cloudflare no envía archivos por trozos | Corregido. Falta verlo en un iPhone real |
| Media | Sin preguntas frecuentes, guías ni precios | Corregido |
| Media | Sin forma de saber cuántos contactos trae la web | Corregido con un recuento propio y anónimo |
| Media | `http://` no salta a `https://` | Corregido: salta siempre a la versión segura |
| Baja | Correo de Gmail en la web | Corregido: hola@ibraguimovstudio.com |

**La frase pegada** («QueteencuentrenenGoogle…»): en el código ya había espacios entre palabras, pero quedaban fuera de cada palabra animada y algunos lectores los perdían. Ahora van dentro y la frase completa está en el texto.

## Robots

Con diez robots distintos (Google, Bing, GPTBot, OAI-SearchBot, ChatGPT-User, Perplexity, Claude, Apple, DuckDuckGo) la respuesta es 200, con todo el texto y sin `noindex`. Se repite con `npm run ia`.
