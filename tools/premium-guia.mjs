// Página con todo lo necesario para publicar el contenido premium: vídeo o carrusel, texto para copiar, respuesta a quien escriba y fecha.
// Uso: node tools/premium-guia.mjs  →  pack-instagram/premium/GUIA.html (se abre con doble clic; no se sube a ningún sitio)
import fs from 'node:fs';
const SAL = 'pack-instagram/premium', font = (f) => `data:font/woff2;base64,${fs.readFileSync(`public/fonts/${f}.woff2`).toString('base64')}`;
const PIEZAS = [
  { id: '01-cerrado', nombre: 'Cerrado', fecha: 'Martes 29 de diciembre', clave: 'ABIERTO', texto: `Son las doce menos diez de la noche. Alguien busca una peluquería, un taller o un dentista cerca de casa.

Encuentra tu negocio, abre tu web y no carga. O carga y no dice cómo pedir cita. Así que abre la siguiente.

Tu local tiene horario. Tu web no debería tenerlo.

Escríbeme «ABIERTO» por mensaje, mándame tu web y te digo qué mejoraría primero.

#paginasweb #negociolocal #peluqueria #autonomos #madrid`, resp: `¡Hola! Gracias por escribir. Mándame el enlace de tu web, o el nombre del negocio si todavía no tienes, y te digo qué mejoraría primero.` },
  { id: '05-de-cinco-a-una', nombre: 'De cinco a una', fecha: 'Sábado 2 de enero', clave: 'APP', hist: 'h3-citas', texto: `El cuaderno. La hoja de cálculo. El WhatsApp. La calculadora. Y tu memoria.

Si para saber qué te debe un cliente tienes que mirar en cinco sitios, un día se te va a escapar algo.

Hago aplicaciones a medida: tu agenda, tus clientes y tus cobros en la misma pantalla. Lo que usas, y nada más. Y si ya existe un programa que te sirve, te lo digo.

Escríbeme «APP» y cuéntame qué tarea te quita más tiempo.

Los datos del vídeo son de ejemplo.

#aplicaciones #autonomos #pymes #gestion #organizacion`, resp: `¡Hola! Cuéntame: ¿a qué te dedicas y qué tarea te quita más tiempo cada semana? ¿Dónde lo apuntas ahora? Con eso te digo si merece la pena una aplicación o si te basta con algo que ya existe.` },
  { id: '03-la-llamada', nombre: 'La llamada', fecha: 'Jueves 7 de enero', clave: 'RESERVAS', hist: 'h1-reservar', ia: 1, texto: `Suena el teléfono justo cuando tienes las manos en la masa. No lo coges. Y quien llamaba ya está llamando a otro.

Con una página de reservas, el cliente elige día, hora y cuántos son. A ti te llega escrito y sigues trabajando.

Escríbeme «RESERVAS» y te enseño cómo quedaría en tu negocio.

Los datos del vídeo son de ejemplo.

#restaurantes #hosteleria #reservas #bares #negociolocal`, resp: `¡Hola! ¿Cómo se llama tu local y cómo te llegan ahora las reservas: por teléfono, WhatsApp, en persona…? Dime también si tienes web. Con eso te enseño cómo quedaría en tu caso.` },
  { id: '08-tu-restaurante', carr: 7, nombre: 'Tu restaurante', fecha: 'Sábado 9 de enero', clave: 'RESERVAS', ia: 1, texto: `Cinco cosas que la web de un restaurante debería hacer:

1. Tener la carta al día.
2. Dejar reservar sin llamar.
3. Decir si estás abierto.
4. Recoger los encargos ordenados.
5. Dejarte cocinar.

¿Cuántas hace la tuya? Si te sale menos de tres, escríbeme «RESERVAS» y lo miramos.

#restaurantes #hosteleria #cartadigital #bares #cafeterias`, resp: `¡Hola! ¿Cuántas de las cinco hace tu web? Mándame el enlace, o el nombre del local si no tienes, y te digo por cuál empezaría.` },
  { id: '06-las-mismas-preguntas', nombre: 'Las mismas preguntas', fecha: 'Martes 12 de enero', clave: 'IA', hist: 'h5-preguntas', ia: 1, texto: `«¿Abrís hoy?» «¿Cuánto cuesta?» «¿Tenéis hueco?»

Las contestas tú, cada día, también cenando.

Un asistente puede contestar esas preguntas con los datos de tu negocio: tu horario, tus precios, tus huecos. Dice que es un asistente, no se inventa nada y, si no lo sabe, te avisa.

Escríbeme «IA» y te digo en qué te ahorraría tiempo. Si no te compensa, también te lo digo.

La conversación del vídeo es de ejemplo.

#inteligenciaartificial #chatbot #atencionalcliente #pymes #autonomos`, resp: `¡Hola! ¿Cuáles son las tres preguntas que más te repiten y más o menos cuántos mensajes recibes al día? Con eso te digo si un asistente te ahorraría tiempo o si no te compensa.` },
  { id: '11-ia-si-y-no', carr: 6, nombre: 'IA: lo que sí y lo que no', fecha: 'Jueves 14 de enero', clave: 'IA', ia: 1, texto: `Una IA que contesta a tus clientes puede ser una ayuda o un problema. Depende de lo que le dejes hacer.

Sí: horarios, los precios que tú has puesto, apuntar una cita.
No: inventarse un precio, prometer una fecha, cerrar un trato sin ti.

Y siempre tiene que decir que es un asistente.

¿Qué te preguntan a ti todos los días? Escríbeme «IA» y lo vemos.

#inteligenciaartificial #chatbot #pymes #negociolocal #atencionalcliente`, resp: `¡Hola! ¿A qué se dedica tu negocio y qué te preguntan todos los días? Te cuento qué dejaría en manos de un asistente y qué no.` },
  { id: '09-tus-citas', carr: 6, nombre: 'Tus citas', fecha: 'Sábado 16 de enero', clave: 'APP', ia: 1, texto: `Peluquerías, clínicas, talleres, academias: si vives de las citas, la agenda es el negocio.

Señales de que ya no te cabe: miras en tres sitios para dar una hora, has citado a dos personas a la vez, preguntas lo que ya te contaron.

En la quinta lámina te digo cuándo no necesitas una aplicación. También pasa.

¿Qué tarea te quita más tiempo? Escríbeme «APP».

#peluqueria #clinicas #talleres #academias #autonomos`, resp: `¡Hola! ¿Cuántas personas dais citas en tu negocio y dónde las apuntáis ahora? Con eso te digo si te hace falta algo a medida.` },
  { id: '04-que-te-encuentren', nombre: 'Que te encuentren', fecha: 'Martes 19 de enero', clave: 'MAPA', hist: 'h4-google', ia: 1, texto: `Alguien busca lo que tú vendes, a dos calles de tu puerta. Y le salen otros.

Google no adivina. Hay que contarle qué haces, dónde estás y cuándo abres, y contarlo igual en todas partes.

¿Salir el primero? Nadie serio te lo puede prometer. Dejarlo bien contado, sí.

Escríbeme «MAPA» y miro cómo te ve Google hoy.

#seolocal #google #negociolocal #comerciolocal #madrid`, resp: `¡Hola! Dime el nombre exacto de tu negocio y en qué barrio o ciudad estás. Miro cómo apareces hoy en Google y te digo qué arreglaría primero.` },
  { id: '10-antes-de-pagar', carr: 7, nombre: 'Antes de pagar una web', fecha: 'Jueves 21 de enero', clave: 'PRECIO', texto: `Guarda esto para el día que compares presupuestos.

¿Qué incluye y qué no?
¿A nombre de quién va el dominio?
¿Qué se paga cada año?
¿Quién escribe los textos?
¿Cuándo está lista?

Si te contestan las cinco por escrito, vas bien.

¿Quieres mi respuesta? Escríbeme «PRECIO».

#paginasweb #presupuesto #autonomos #emprendedores #pymes`, resp: `¡Hola! Para darte un precio necesito tres cosas: 1) a qué te dedicas y dónde, 2) qué quieres que haga la web (que te llamen, reservar, vender…) y 3) si ya tienes textos y fotos. Con eso te lo paso por escrito, con la fecha.` },
  { id: '07-la-prueba', nombre: 'La prueba', fecha: 'Sábado 23 de enero', clave: 'PRUEBA', hist: 'h6-movil', texto: `Coge el móvil y abre tu web. Tres preguntas:

¿Se abre antes de contar tres?
¿Se lee sin abrir los dedos?
¿Se puede reservar o escribir con un toque?

Si has fallado una, ahí pierdes clientes.

Escríbeme «PRUEBA» con el enlace de tu web y la hago yo también.

#paginasweb #diseñoweb #negociolocal #autonomos #pymes`, resp: `¡Hola! Mándame el enlace de tu web. La abro en el móvil, hago las tres pruebas y te digo cuál falla y cómo se arregla.` },
  { id: '02-cuanto-cuesta', nombre: '¿Cuánto cuesta una web?', fecha: 'Martes 26 de enero', clave: 'PRECIO', hist: 'h2-precio', texto: `Preguntas en cinco sitios y te dan cinco precios. Normal que no te aclares.

Esto es lo que se paga hoy en España, como orientación:

Página de captación (1 a 3 páginas): de 500 a 1.200 €
Web de negocio (4 a 8 páginas): de 800 a 2.500 €
Tienda pequeña (hasta 50 productos): de 1.500 a 3.500 €

Cambia según las páginas, si hay reservas o pagos, quién hace los textos y las fotos, y los idiomas.

Son precios de mercado publicados por Cronoshare, consultados en diciembre de 2026. No son mis tarifas: el tuyo te lo doy por escrito antes de empezar.

Escríbeme «PRECIO» y te digo cuánto costaría la tuya.

#paginasweb #cuantocuesta #autonomos #emprendedores #tiendaonline`, resp: `¡Hola! Para decirte cuánto costaría la tuya necesito tres cosas: 1) a qué te dedicas y dónde, 2) qué quieres que haga la web (que te llamen, reservar, vender…) y 3) si ya tienes textos y fotos. Con eso te paso el precio y la fecha por escrito.` },
];
const { cola } = await import('./cola.mjs'); for (const p of PIEZAS) p.texto = cola.find((x) => x.id === `p${p.id}`)?.texto ?? p.texto; // manda lo que se va a publicar
const HIST = { 'h1-reservar': ['Encuesta', 'Sí / No'], 'h2-precio': ['Preguntas', '¿Tú qué dirías?'], 'h3-citas': ['Encuesta', 'Cuaderno / WhatsApp / App / En la cabeza'], 'h4-google': ['Encuesta', 'Sí / No / Me da miedo mirar'], 'h5-preguntas': ['Preguntas', 'Escríbela aquí'], 'h6-movil': ['Encuesta', 'Menos de 3 segundos / Más de 3 / No tengo web'] };
const e = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), falta = [];
const hay = (f) => { if (!fs.existsSync(`${SAL}/${f}`)) falta.push(f); return f; };
const copia = (t, n) => `<div class="t"><div class="th"><b>${n}</b><button type="button">Copiar</button></div><pre>${e(t)}</pre></div>`;
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Contenido premium · Ibraguimov Studio</title><style>
@font-face{font-family:Bodoni;src:url(${font('bodoni')});font-weight:400 900}@font-face{font-family:Bodoni;font-style:italic;src:url(${font('bodoni-italica')});font-weight:400 900}@font-face{font-family:Hanken;src:url(${font('hanken')});font-weight:100 900}
*{box-sizing:border-box;margin:0}body{background:#070A1C;color:#F6EFE6;font:500 16px/1.5 Hanken;padding:48px 24px 90px}main{max-width:1120px;margin:auto}h1{font:400 60px/1.03 Bodoni;letter-spacing:-.02em}h1 em,h2 em{color:#EDB18A}h2{font:400 36px/1.1 Bodoni;margin:64px 0 18px}.i{max-width:62ch;color:#C9CDE0;margin-top:14px}
ol{padding-left:20px;max-width:68ch;color:#DDE0EE}ol li{padding:4px 0}.g{border-top:1px solid #2A315A;padding:34px 0;display:grid;grid-template-columns:270px minmax(0,1fr);gap:36px}.g video,.g img{width:100%;border-radius:14px;display:block;background:#000}.fe{color:#EDB18A;font-weight:650}.g h3{font:400 34px/1.1 Bodoni;margin:2px 0 12px}
.a{color:#C9CDE0;margin-bottom:14px}.a b{color:#FFD9BC}.ti{display:flex;gap:10px;overflow-x:auto;padding-bottom:8px;margin-bottom:14px}.ti img{width:150px;aspect-ratio:4/5;flex:none;border-radius:8px}.t{background:#10163A;border-radius:12px;margin-top:12px}.th{display:flex;justify-content:space-between;align-items:center;padding:10px 14px 0 18px}pre{white-space:pre-wrap;font:500 15px/1.5 Hanken;padding:6px 18px 18px;color:#E9EAF4}
button{font:650 15px Hanken;color:#1C0C04;background:#E8A679;border:0;border-radius:99px;padding:9px 18px;cursor:pointer}button:hover{background:#F5BC94}button:focus-visible{outline:3px solid #fff}.hs{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:20px}.hs img{width:100%;border-radius:12px}.hs p{font-size:15px;color:#C9CDE0;margin-top:8px}.hs b{color:#fff;display:block}
table{border-collapse:collapse;width:100%}td{padding:9px 12px 9px 0;border-top:1px solid #2A315A}@media(max-width:720px){.g{grid-template-columns:minmax(0,1fr)}h1{font-size:42px}}</style><main>
<h1>Tu contenido <em>premium</em></h1><p class="i">Siete reels, cuatro carruseles y seis historias. Todo se publica solo, un contenido al día, junto con lo que ya estaba programado.</p>
<h2>Calendario</h2><table>${PIEZAS.map((p) => `<tr><td class="fe">${p.fecha}</td><td>${p.carr ? 'Carrusel' : 'Reel'}: ${p.nombre}</td><td>${p.hist ? `Historia: ${p.hist}` : ''}</td></tr>`).join('')}</table>
<h2>Cómo funciona</h2><ol><li>Todo sale solo a las 20:05 en su fecha, con su texto, su portada y la etiqueta de IA donde hace falta.</li><li>La historia sale el mismo día, con la palabra que hay que responder.</li><li>El asistente revisa comentarios y mensajes cada hora y contesta.</li><li>Los precios y los acuerdos los cierras tú: entra en el chat cuando alguien te pida presupuesto. Desde que escribes tú, el asistente se calla.</li></ol>
<h2>Piezas</h2>${PIEZAS.map((p) => `<section class="g"><div>${p.carr ? `<img src="${hay(`${p.id}/1.jpg`)}" alt="">` : `<video controls preload="none" poster="${hay(`${p.id}-portada.jpg`)}" src="${hay(`${p.id}.mp4`)}"></video>`}</div><div><p class="fe">${p.fecha}</p><h3>${p.nombre}</h3><p class="a">${p.carr ? `Carpeta <b>${p.id}</b>, ${p.carr} láminas en orden` : `Archivo <b>${p.id}.mp4</b>`} · Palabra <b>${p.clave}</b>${p.ia ? ' · <b>Etiqueta de IA</b>' : ''}</p>${p.carr ? `<div class="ti">${Array.from({ length: p.carr }, (_, i) => `<img src="${hay(`${p.id}/${i + 1}.jpg`)}" alt="">`).join('')}</div>` : ''}${copia(p.texto, 'Texto de la publicación')}${copia(p.resp, `Pregunta que puedes hacerle tú para seguir`)}</div></section>`).join('')}
<h2>Historias</h2><p class="i" style="margin-bottom:22px">Salen solas el día que indica el calendario.</p><div class="hs">${Object.keys(HIST).map((k) => `<div><img src="${hay(`historias/${k}.jpg`)}" alt=""><p><b>${k}</b></p></div>`).join('')}</div>
</main><script>document.addEventListener('click',(ev)=>{const b=ev.target.closest('button');if(!b)return;const r=document.createRange(),p=b.closest('.t').querySelector('pre');r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand('copy');s.removeAllRanges();b.textContent='Copiado';setTimeout(()=>{b.textContent='Copiar'},1600)})</script></html>`;
fs.writeFileSync(`${SAL}/GUIA.html`, html); console.log(falta.length ? `Faltan: ${falta.join(', ')}` : 'Guía lista, no falta nada');
for (const p of PIEZAS) if (p.texto.length > 2200) console.error('texto largo', p.id);
