# Estado del proyecto

Actualizado el 30 de diciembre de 2026.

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
| Alta en Google y Bing | Real | Dominio verificado en los dos. Google leyó el mapa: 33 páginas, «Correcto». Salir en los resultados tarda de días a semanas. Del 14 al 28/12/2026, según Search Console (dato observado): 482 apariciones, 9 clics, posición media 65,2 En Bing (observado el 30/12/2026): 81 páginas conocidas, 1 en el buscador, 0 apariciones; el resto, «detectada, pero no rastreada». Ese día se enviaron las 82 a mano |
| Textos legales | Parcial | Publicados con los datos de Dody. Falta la revisión de un gestor |
| Velocidad | Real | 100 en las cuatro notas de PageSpeed Insights en móvil (15/12/2026, con las secciones nuevas); LCP 1,7 s en móvil y 0,4 s en ordenador |
| Recuento anónimo de visitas | Real | `npm test` (13 casos) y `npm run informe` sobre la base de datos publicada |
| Creador de enlaces de WhatsApp | Real | `npm run e2e` lee el QR descargado |
| Vídeo en iPhone | Parcial | Corregido para funcionar sin envío por trozos. Sin probar en un iPhone real |
| Web en seis idiomas, 81 páginas | Real | `npm run e2e` sobre la web publicada: 38 de 38 (15/12/2026) |
| Opiniones de clientes en la portada y en `/opiniones` | Real | `npm test` (envío, permisos, textos peligrosos, límite) y recorrido completo con servidor local: enviar, aprobar, responder y retirar. En la web publicada se envió una de prueba, se comprobó que no se veía y se borró |
| Aviso por correo a Dody | Real | Envío desde la web publicada sin errores (15/12/2026). Que entre en la bandeja principal solo lo ve Dody |
| Revisión automática diaria | Real | Ejecutada cinco veces seguidas en el servidor publicado el 15/12/2026: 81 páginas y las cinco webs bien. Usa unos 20 ms de procesador, el doble de lo que anuncia el plan gratuito; no se ha cortado ninguna vez y el panel avisa si dejara de hacerse |
| SEO, GEO y AEO explicados en la portada, en su servicio y en una guía | Real | `npm run e2e`. Que suban las visitas no está demostrado: se medirá en el panel |
| Panel privado `/panel`: visitas, opiniones y revisión | Real | Responde 200; sin la clave, los datos y las opiniones dan 401 |
| Documentos en el panel: presupuestos, facturas, recibos, contratos, clientes, sello e IVA | Real | `tests/negocio.test.ts`: cuentas al céntimo, numeración sin saltos con pulsaciones a la vez, facturas cerradas y acceso con clave, sobre SQLite con las mismas tablas. Recorrido completo en Chrome a 1366 × 633 y 390 × 844, con los PDF revisados |
| Anuncios de pago en el panel: qué trae cada uno | Parcial | `tests/web.test.ts`: quien entra por `?utm_source=anuncio-…` y escribe desde la página siguiente cuenta para el anuncio. Las consultas de DNI Directos y DNI Growth, probadas en las bases publicadas. Los cuatro anuncios están publicados en Meta desde el 29/12/2026 y programados del 7 al 9/01/2027: falta verlo con visitas reales |
| Vídeos de los anuncios: DNI Directos, DNI Growth e Ibraguimov Studio | Real | `node tools/reel3d.mjs anuncio-directos`, `anuncio-growth` y `anuncio-studio`: 1080 × 1920 a 60 imágenes por segundo, 37 a 38 segundos, con pantallas de las cuentas de demostración y logotipos originales de cada servicio. Revisados escena a escena. En uso en cuatro anuncios de Meta, publicados y aprobados por Meta el 29/12/2026 y programados del 7 al 9/01/2027; sin resultados todavía |
| Palabras clave nuevas en cinco páginas de servicios, página para autónomos y sectores en `llms.txt` | Real | `npm run check` y `npm run e2e`. Que suban las visitas no está demostrado: se medirá en Search Console |
| Ficha de Google con portada nueva y 27 servicios, también para clientes de otros países | Parcial | Guardado y releído el 30/12/2026; la portada ya se ve en Maps y la descripción nueva está aprobada. Los servicios pasan una revisión de Google de hasta un día. Al buscar el nombre en Maps todavía no sale |
| Ficha en Bing Places | Real, en publicación | Importada de la ficha de Google el 30/12/2026 con permiso de Dody, y ya verificada. Sin sincronización automática. Calle vacía y opción de ocultarla marcada. 12 fotos, correo del estudio y 16 servicios. Bing anuncia que se publica en 7-12 días. Su revisión de la web, terminada el mismo día: 85 páginas, 0 errores y un solo tipo de aviso, imágenes sin descripción: el logotipo junto al nombre y otras de adorno, a propósito |
| Papelera, eliminación y segundo sello con fecha | Real | `tests/negocio.test.ts`: recuperar, eliminar sin dejar huecos con pulsaciones a la vez, facturas cobradas o antiguas que se quedan, sellos inventados rechazados. Pantallas revisadas en ordenador y móvil con datos de prueba |
| Solicitud de pago, acuerdo en plazos, bloqueo de facturas sin alta en Hacienda y condiciones nuevas | Real | `tests/negocio.test.ts`: vencimientos a fin de mes, factura bloqueada sin alta, solicitud sin IVA ni retención, permanencia y recargo solo a empresas. Textos comprobados en el BOE (Ley 3/2004, arts. 7 a 9; RDL 1/2007, art. 62; Código Civil, arts. 1152 a 1154) el 22/12/2026. No los ha revisado un abogado |
| Entrada al panel con código al correo en aparatos nuevos | Real | `tests/web.test.ts`: código de 6 cifras, un solo uso, caduca, aparato reconocido después; en la web publicada `/panel/codigo` falso da 410 y sin origen 403 |
| Pestaña Aplicaciones: usuarios, pagos, ingresos y avisos de las tres apps | Real | Consultas probadas una a una contra las tres bases de datos publicadas (21/12/2026). Sin la clave da 401. Pantalla revisada con datos de prueba a 1009 px y 375 px |
| Pestaña Campañas: plantillas, precio final y encender o apagar | Parcial | `tests/campanas.test.ts` (fechas, medianoche de Madrid, topes). Tablas creadas en las tres bases. Pantalla revisada con datos de prueba. Sin encender nunca una campaña real: lo decide Dody |
| Campañas dentro de DNI Directos | Real | `tests/campaign.test.ts` y `plan-margins` en su repositorio; publicado el 21/12/2026, `/v1/campaign` responde sin campaña |
| Campañas dentro de DNI Growth | Real | `apps/api/test/campaign.test.ts` y sus 711 pruebas; publicado el 21/12/2026, `/api/v1/public/campaign` responde sin campaña |
| Facturas con Verifactu | No hecho | Obligatorio para autónomos desde el 6/10/2028 |
| Aviso de Google por la fecha de `/sobre-mi` | Parcial | Corregido; validación en Search Console iniciada el 15/12/2026, sin resultado todavía |
| Lectura de páginas nuevas por Google | Parcial | Search Console, dato observado, actualizado el 25/12/2026: 68 páginas en Google y 14 conocidas sin leer, sobre todo de la versión en inglés. Los dos avisos de error 404 son `/*` y `/*.md`, que no son páginas. Mapa reenviado y 81 páginas avisadas por IndexNow el 30/12/2026 |
| Ficha de Google | Real | Verificada el 30/12/2026 y visible en el buscador y en Maps («Abierto 24 horas»). 17 servicios, 4 categorías, redes, fotos, cuatro vídeos, tres novedades y cuatro productos. Sin reseñas todavía |
| Enlaces desde los otros cuatro proyectos | Real | Publicado el 15/12/2026 en el pie y en los datos para buscadores de dnigrowth.com, dnigym.com, dnidirectos.com y correderamadrid.com |
| Instagram: publicación automática | Parcial | 17/12/2026: carrusel, vídeo y seis historias publicados y leídos de vuelta en @ibraguimovstudio. La tarea de la nube se probó ese día y no repitió nada; su primera publicación sola es la del 18/12 |
| Primera reseña y otros perfiles | Bloqueado | Solo puede hacerlo Dody: `seo/HUMAN-TASKS.md` |

## Origen de las capturas

- **DNI Growth**: aplicación real ejecutada en local. La auditoría es de dnigym.com (500 páginas, 14/12/2026). Los contactos del CRM son de ejemplo y llevan «(ejemplo)» en el nombre. En la captura de páginas de captación se ha borrado una dirección interna de pruebas.
- **DNI Gym**: aplicación real en su modo de demostración, con datos de ejemplo.
- **DNI Directos**: grabación del panel real, con canales y cifras de ejemplo.
- **Corredera Gourmet**: capturas de la web publicada en correderamadrid.com.

La web lo indica debajo de cada proyecto.
