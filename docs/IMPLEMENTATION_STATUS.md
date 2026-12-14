# Estado del proyecto

Actualizado el 14 de diciembre de 2026.

| Parte | Estado | Prueba |
| --- | --- | --- |
| Portada con retrato y alas 3D | Real | `npm run e2e`; 60 imágenes por segundo en un Intel HD 4000 a 1366 × 589 |
| Cuatro proyectos con 24 funciones y sus paneles | Real | `npm run e2e` pulsa las 24 y comprueba el panel que aparece |
| Vídeo del panel de DNI Directos | Real | `npm run e2e` comprueba que se reproduce y salta a cada función |
| Servicios en anillo 3D | Real | `npm run e2e` recorre los 7 |
| Formulario a WhatsApp o correo | Real | `npm test` y `npm run e2e` comprueban el texto que llega |
| Copiar datos y guardar contacto | Real | `npm run e2e` lee el portapapeles y el archivo descargado |
| Tarjetas de visita para imprenta | Real | `npm run cards` lee el QR de la imagen final |
| Publicación en internet | Real | https://ibraguimov-studio.ibraguimova19.workers.dev (Cloudflare Workers), con `npm run e2e` sobre la web publicada |
| Dominio propio | Pendiente | Falta que Dody confirme el nombre y lo compre |
| Aviso legal | Bloqueado | Faltan el NIF y el domicilio profesional de Dody |

## Origen de las capturas

- **DNI Growth**: aplicación real ejecutada en local. La auditoría es de dnigym.com (500 páginas, 14/12/2026). Los contactos del CRM son de ejemplo y llevan «(ejemplo)» en el nombre. En la captura de páginas de captación se ha borrado una dirección interna de pruebas.
- **DNI Gym**: aplicación real en su modo de demostración, con datos de ejemplo.
- **DNI Directos**: grabación del panel real, con canales y cifras de ejemplo.
- **Corredera Gourmet**: capturas de la web publicada en correderamadrid.com.

La web lo indica debajo de cada proyecto.
