# Direcciones de la web

```
/                                 Portada
/servicios                        Los 7 servicios
  /servicios/diseno-web · aplicaciones-a-medida · inteligencia-artificial
  /servicios/posicionamiento-seo · video-y-redes · directos-24-horas · hosteleria-y-comercio
/portfolio                        Los 4 proyectos
  /portfolio/dni-growth · dni-gym · dni-directos · corredera-gourmet
/precios   /proceso   /sobre-mi   /contacto   /faq   /glosario   /prensa
/blog                             6 guías
/herramientas/enlace-whatsapp     Herramienta gratuita
/legal/aviso-legal · privacidad · cookies · condiciones
/hola                             Tarjeta digital del QR (no sale en buscadores)
```

## Reglas

- Minúsculas, sin tildes, sin barra final y sin `.html`. Las variantes redirigen con 301.
- Una sola dirección por tema. Ninguna página queda a más de tres pulsaciones de la portada.
- Cada servicio enlaza con su proyecto, su guía y sus precios. Cada guía, con su servicio.
- Si una página cambia de dirección, se añade a `MOVED` en `vite.config.ts`.

## Redirecciones permanentes

| Desde | Hasta |
| --- | --- |
| La dirección antigua de `workers.dev` | La misma ruta en ibraguimovstudio.com |
| `www.ibraguimovstudio.com` | La misma ruta sin `www` |
| `/privacidad`, `/privacidad.html` | `/legal/privacidad` |
| `/cookies`, `/proyectos/…`, `/como-trabajo` y otras variantes | Su página actual |

Si algún día hay versión en inglés, irá en `/en/` con sus propias búsquedas y con `hreflang` en los dos sentidos.
