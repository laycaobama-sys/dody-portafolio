# Estado del proyecto

Actualizado el 14 de diciembre de 2026.

| Parte | Estado | Prueba |
| --- | --- | --- |
| Portada con retrato y alas 3D | Real | `npm run e2e`; 60 imágenes por segundo en un Intel HD 4000 a 1366 × 589 |
| Cuatro proyectos con 24 funciones y sus paneles | Real | `npm run e2e` pulsa las 24 y comprueba el panel que aparece |
| Vídeo del panel de DNI Directos | Real | `npm run e2e` comprueba que se reproduce y salta a cada función |
| Servicios en anillo 3D | Real | `npm run e2e` recorre los 7 |
| Formulario a WhatsApp o correo, con casilla de privacidad | Real | `npm test` y `npm run e2e` comprueban el texto que llega |
| Copiar datos y guardar contacto | Real | `npm run e2e` lee el portapapeles y el archivo descargado |
| Tarjetas de visita para imprenta | Real | `npm run cards` lee el QR de la imagen final |
| Dominio ibraguimovstudio.com | Real | `npm run e2e` completo sobre la web publicada: 31 de 31. La dirección antigua y `www` responden 301 |
| Correo hola@ibraguimovstudio.com | Real | Reenvío activo en Cloudflare. Para responder desde esa dirección falta un paso de Dody |
| 33 páginas para buscadores y tarjeta digital `/hola` | Real | `npm run e2e` revisa título, descripción, datos, enlaces e imágenes de todas |
| Alta en Google y Bing | Real | Dominio verificado en los dos. Google leyó el mapa: 33 páginas, «Correcto». Salir en los resultados tarda de días a semanas |
| Textos legales | Parcial | Publicados con los datos de Dody. Falta la revisión de un gestor |
| Velocidad | Real | 100 en PageSpeed Insights (14/12/2026); LCP 1,7 s en móvil y 0,4 s en ordenador |
| Recuento anónimo de visitas | Real | `npm test` (13 casos) y `npm run informe` sobre la base de datos publicada |
| Creador de enlaces de WhatsApp | Real | `npm run e2e` lee el QR descargado |
| Vídeo en iPhone | Parcial | Corregido para funcionar sin envío por trozos. Sin probar en un iPhone real |
| Ficha de Google, reseñas y perfiles | Bloqueado | Solo puede hacerlo Dody: `seo/HUMAN-TASKS.md` |

## Origen de las capturas

- **DNI Growth**: aplicación real ejecutada en local. La auditoría es de dnigym.com (500 páginas, 14/12/2026). Los contactos del CRM son de ejemplo y llevan «(ejemplo)» en el nombre. En la captura de páginas de captación se ha borrado una dirección interna de pruebas.
- **DNI Gym**: aplicación real en su modo de demostración, con datos de ejemplo.
- **DNI Directos**: grabación del panel real, con canales y cifras de ejemplo.
- **Corredera Gourmet**: capturas de la web publicada en correderamadrid.com.

La web lo indica debajo de cada proyecto.
