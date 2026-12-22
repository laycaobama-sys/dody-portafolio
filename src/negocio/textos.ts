/**
 * Textos de los documentos, los mensajes y la guía. Aquí no hay ningún dato personal: los pone el panel al rellenar.
 * {{dato}} = hueco · {{#emp}}…{{/emp}} solo si el cliente es empresa · {{#par}}…{{/par}} solo si es particular · ::bloque = parte calculada
 */
import type { Tipo } from './cuentas';

export interface Plantilla { id: Tipo; grupo: string; n: string; t: string; nota: string; md: string; sub?: string; clausulas?: 1; emp?: 1; par?: 1; sello?: 1 }
/** Recargo fijo por cada pago que llega tarde. Solo a empresas y profesionales: a un particular, un juez se lo quitaría. */
const RECARGO = '50 €';
export const C = {
  pago: `El pago se hace por transferencia a la cuenta que aparece en cada factura. El Estudio emite una factura por cada pago. Cada factura se paga en el plazo que indica y, como muy tarde, el último día del mes en que se emite. {{#emp}}Si el Cliente está obligado a practicar retención de IRPF, la descuenta de cada factura y la ingresa en Hacienda a nombre del Estudio.{{/emp}}

La cuenta del Estudio no cambia sin avisar por teléfono. Si el Cliente recibe un mensaje con otra cuenta, debe llamar al {{yo_tel}} antes de pagar.`,
  mora: `{{#emp}}Cada pago que llegue después de su fecha límite lleva un **recargo fijo de ${RECARGO}** por gastos de gestión y de cobro, que se suma a lo que se debe. Ese recargo ya incluye los 40 € que fija la Ley 3/2004, de 29 de diciembre. Desde el día siguiente al vencimiento se suma también el interés de demora de esa ley, sin necesidad de aviso. Si reclamar la deuda cuesta más, el Cliente paga además los gastos que se justifiquen. Pagar el recargo no sustituye al pago pendiente.

Si el precio se paga en varias partes y una sigue sin pagar 15 días después de reclamarla por escrito, el Estudio puede pedir de una vez todo lo que falte.{{/emp}} {{#par}}Si el Cliente es un particular, se aplica solo el interés legal del dinero, desde que el Estudio reclame el pago por escrito.{{/par}}

El Estudio puede parar el trabajo o el servicio si un pago sigue pendiente cinco días después de recordarlo por escrito. El plazo de entrega se mueve los mismos días que dure la parada, y el trabajo se retoma cuando todo está al día.`,
  aporta: `El Cliente entrega los textos, las fotos, el logotipo, los accesos y la información que necesita el trabajo, y responde a las consultas en un máximo de {{dias_respuesta}} días laborables. Si se retrasa, el plazo se mueve en la misma medida y los pagos previstos no se retrasan por ello.

El Cliente garantiza que tiene permiso para usar los materiales que entrega. Si alguien reclama por ellos, responde el Cliente.`,
  revisiones: `El precio incluye {{rondas}} rondas de cambios en cada fase. Una ronda es una lista de cambios enviada de una vez, dentro de lo que se acordó. Las rondas que no se usan no se descuentan ni se guardan para otro trabajo. Volver a una fase que ya estaba aprobada se cobra como un cambio.

Lo que no estaba previsto se trata como un cambio: el Estudio dice por escrito cuánto cuesta y cómo afecta al plazo, y solo se hace si el Cliente lo aprueba por escrito.`,
  entrega: `Cuando el trabajo está terminado, el Cliente lo revisa en un enlace y tiene {{dias_conformidad}} días laborables para dar su conformidad o decir qué falta respecto a lo acordado. {{#emp}}Si el Cliente es empresa o profesional y no responde, el Estudio se lo recordará por escrito; pasados cinco días laborables más sin respuesta, o si empieza a usar el trabajo, se entenderá entregado y conforme.{{/emp}}

La publicación en el dominio del Cliente se hace cuando está pagado el último importe previsto antes de publicar.`,
  garantia: `Durante {{garantia}} días desde la publicación, el Estudio corrige sin coste los fallos del trabajo entregado. No son fallos los cambios de gusto, las novedades ni los problemas causados por otras personas, otros programas o un mal uso. {{#emp}}Tampoco se cubre lo que haya modificado el Cliente u otra persona. Mientras haya pagos vencidos, esta corrección queda en espera.{{/emp}} {{#par}}Si el Cliente es un particular, conserva además la garantía legal que le corresponda.{{/par}}`,
  propiedad: `Los textos, las fotos, las marcas y los datos que aporta el Cliente siguen siendo suyos.

Cuando el precio esté pagado por completo, el Estudio cede al Cliente en exclusiva los derechos de explotación del diseño, los textos, las imágenes y el código creados expresamente para este trabajo. La cesión comprende la reproducción, la distribución, la comunicación pública y la transformación, vale para todo el mundo y dura el máximo que permite la ley.

Quedan fuera de esa exclusiva las herramientas, plantillas y piezas de código que el Estudio ya tenía o que usa en otros trabajos. El Cliente recibe permiso para usarlas dentro de este trabajo, sin límite de tiempo y sin pagar más. Los programas, letras, fotos o música de otras empresas se rigen por sus propias licencias.

Mientras quede algo por pagar, el Cliente solo puede usar el trabajo para revisarlo.`,
  cuentas: `El dominio, el alojamiento, el correo y las demás cuentas de otras empresas se contratan a nombre del Cliente siempre que el proveedor lo permita. Su coste lo paga el Cliente y se indica aparte. El Estudio no responde de las subidas de precio, cortes o cambios que decidan esas empresas.`,
  ia: `El Estudio puede usar herramientas de inteligencia artificial como ayuda y revisa siempre el resultado. No introduce en ellas información confidencial ni datos personales del Cliente sin su permiso. Si el trabajo incluye un asistente automático, este avisará a quien lo use de que está hablando con una inteligencia artificial.`,
  secreto: `Cada parte guarda en secreto la información no pública que reciba de la otra, y la usa solo para este trabajo. Esta obligación dura hasta dos años después de terminar. No afecta a lo que ya era público ni a lo que exija la ley o un juez.`,
  datos: `Cada parte usa los datos de contacto de la otra para gestionar el contrato, cobrar y cumplir la ley. La información completa sobre cómo trata el Estudio los datos está en ibraguimovstudio.com/legal/privacidad.

Si el trabajo obliga al Estudio a acceder a datos personales de clientes, usuarios o empleados del Cliente, las partes firman además el anexo de protección de datos.`,
  promesas: `El Estudio se compromete a hacer el trabajo acordado con cuidado. No puede garantizar una posición en Google, que una inteligencia artificial recomiende al Cliente, un número de visitas ni un volumen de ventas, porque dependen de terceros.`,
  responsabilidad: `{{#emp}}Si el Cliente es empresa o profesional, la responsabilidad total del Estudio se limita a lo que el Cliente haya pagado por el encargo que cause el daño, y no incluye los beneficios que se dejen de ganar. Este límite no se aplica si hay mala fe o negligencia grave, ni cuando la ley no lo permita.{{/emp}} {{#par}}Si el Cliente es un particular, el Estudio responde según la ley de consumidores, sin límites añadidos.{{/par}}`,
  portafolio: `El Estudio puede enseñar el resultado público y nombrar al Cliente en su portafolio y en sus redes. Si el Cliente no quiere, basta con que lo diga por escrito, ahora o más adelante. Nunca se muestran datos privados.`,
  avisos: `Los avisos, las aprobaciones y los cambios valen por correo electrónico o por WhatsApp, enviados a los contactos que figuran en este documento. Un mensaje que diga con claridad que se acepta tiene el mismo valor que una firma en papel.`,
  fases: `| Fase terminada | Parte del precio que se cuenta como hecha |
| --- | --- |
| 1. Contenidos y estructura acordados | 15 % |
| 2. Diseño aprobado | 40 % |
| 3. Trabajo terminado en el enlace de revisión | 80 % |
| 4. Listo para publicar | 100 % |`,
  cancelar: `Cualquiera de las partes puede parar el trabajo avisando por escrito. Se paga lo hecho hasta ese momento según esta tabla, y se entrega cuando está pagado:

::fases

Si una fase está a medias, se cuenta la parte hecha. {{#emp}}**El primer pago no se devuelve** si quien cancela es un Cliente empresa o profesional: reserva la agenda del Estudio y cubre la preparación. Si lo hecho vale más, se paga la diferencia.{{/emp}} Lo que el Cliente haya pagado de más se le devuelve en 14 días; si ha pagado de menos, recibe una factura por lo que falta. Los gastos de otras empresas ya contratados con permiso del Cliente no se devuelven.

Si quien cancela es el Estudio sin que el Cliente haya incumplido, devuelve lo cobrado por la parte que no esté hecha.

Si una parte incumple algo importante y no lo arregla en 15 días desde que la otra se lo pide por escrito, la otra puede dar el contrato por terminado y reclamar los daños que correspondan. Si el incumplimiento es del Estudio, el Cliente no paga las partes que no le sirvan. No pagar a tiempo es un incumplimiento importante.`,
  desistir: `Si el Cliente contrata como particular y a distancia, tiene 14 días naturales desde la firma o la aceptación para echarse atrás sin dar motivos. Si ha pedido por escrito que el trabajo empiece antes, paga solo la parte proporcional ya hecha. El derecho se pierde cuando el servicio se ha prestado por completo con su permiso expreso. El anexo para particulares explica cómo hacerlo e incluye el formulario.`,
};
const ID = `El presente documento lo firman, por una parte, **{{yo_nombre}}**, con NIF {{yo_nif}} y domicilio en {{yo_domicilio}}, que trabaja con el nombre comercial {{yo_marca}} (en adelante, «el Estudio»). Y por otra, **{{cli_nombre}}**, con NIF {{cli_nif}} y domicilio en {{cli_domicilio}} (en adelante, «el Cliente»){{#emp}}, representado por {{cli_contacto}}, que declara tener facultades para firmar{{/emp}}.`;

export const DOCS: Plantilla[] = [
{ id: 'presupuesto', grupo: 'Antes de empezar', n: 'Presupuesto', t: 'Presupuesto', sello: 1, nota: '', sub: '{{titulo}}', md: `
::datos-presupuesto

## Qué voy a hacer
::alcance

## Precio
::lineas
::totales

## Cuándo se paga
::pagos

## Cuándo estará
**{{plazo}}**, contados desde que aceptas el presupuesto, haces el primer pago y me entregas lo necesario para empezar.

## Qué no está incluido
::excluye

## Gastos de otras empresas
::terceros

## Cambios, revisiones y garantía
Tienes {{rondas}} rondas de cambios en cada fase. Si pides algo que no está aquí, te digo antes cuánto cuesta y cuánto tarda. Después de publicar corrijo sin coste los fallos durante {{garantia}} días.

Este presupuesto se completa con las Condiciones generales y la Política de cambios, revisiones y cancelaciones, que recibes junto a él.

## Cómo aceptarlo
Responde a este mensaje con «Acepto el presupuesto {{pre_num}}» o devuélvemelo firmado. Vale hasta el {{pre_valido}}.

{{#par}}Si contratas como particular, tienes 14 días para echarte atrás. Lo explica el Anexo para particulares, donde también puedes pedirme que empiece antes.{{/par}}

::menciones

::firmas-presupuesto` },

{ id: 'contrato-proyecto', sello: 1, grupo: 'Contratos', n: 'Contrato de proyecto', nota: 'Para una web o una aplicación. Va con el presupuesto aceptado.', t: 'Contrato de proyecto', sub: '{{titulo}}', clausulas: 1, md: `
En {{lugar}}, a {{fecha_contrato}}.

${ID}

## Qué se contrata
El Cliente encarga al Estudio este trabajo: **{{titulo}}**. Comprende:

::alcance

No está incluido:

::excluye

## Documentos que forman el contrato
Forman parte de este contrato el presupuesto {{pre_num}}, las Condiciones generales y la Política de cambios, revisiones y cancelaciones, que el Cliente ha recibido. Si se contradicen, manda primero este contrato, después el presupuesto y por último los demás.

## Precio
El precio es de {{precio}}. Es cerrado: solo cambia si el Cliente aprueba un cambio por escrito.

## Pagos
::pagos

${C.pago}

## Retrasos en el pago
${C.mora}

## Plazo
El trabajo estará terminado en **{{plazo}}**, contados desde que el contrato está firmado, el primer pago recibido y el material inicial entregado.

## Lo que aporta el Cliente
${C.aporta}

## Revisiones y cambios
${C.revisiones}

## Entrega y publicación
${C.entrega}

## Corrección de fallos
${C.garantia}

## De quién es el trabajo
${C.propiedad}

## Dominio y cuentas de otras empresas
${C.cuentas}

## Inteligencia artificial
${C.ia}

## Confidencialidad
${C.secreto}

## Protección de datos
${C.datos}

## Lo que no se puede garantizar
${C.promesas}

## Responsabilidad
${C.responsabilidad}

## Cancelación
${C.cancelar}

{{#par}}## Derecho a echarse atrás
${C.desistir}{{/par}}

## Portafolio
${C.portafolio}

## Avisos
${C.avisos}

## Ley y juzgados
Se aplica la ley española. Antes de ir a juicio, las partes intentarán llegar a un acuerdo hablando durante 15 días. {{#emp}}Si no lo consiguen y el Cliente es empresa o profesional, decidirán los juzgados de Madrid.{{/emp}} {{#par}}Si el Cliente es un particular, decidirán los juzgados de su domicilio.{{/par}}

Las dos partes han leído el contrato, están de acuerdo y lo firman.

::firmas` },

{ id: 'contrato-marco', sello: 1, grupo: 'Contratos', n: 'Contrato marco', t: 'Contrato marco de prestación de servicios y venta', nota: 'Para empresas que te van a encargar varios trabajos.', clausulas: 1, emp: 1, md: `
En {{lugar}}, a {{fecha_contrato}}.

${ID}

## Para qué sirve este contrato
Fija las reglas comunes de todos los trabajos que el Cliente encargue al Estudio, para no firmar un contrato nuevo cada vez. Se aplica a webs, aplicaciones, inteligencia artificial, posicionamiento, vídeo, directos y servicios relacionados, y a la venta de licencias o productos digitales que se indique en cada encargo.

Firmarlo no obliga al Cliente a encargar nada ni al Estudio a aceptar todos los encargos. Tampoco da exclusividad a ninguna de las partes.

## Cómo se encarga cada trabajo
Cada trabajo se acuerda en una hoja de encargo o en un presupuesto aceptado, que indica qué se hace, qué no está incluido, el precio, los pagos y el plazo. El modelo está en el Anexo 1.

Si se contradicen, manda la hoja de encargo en lo que se refiere a ese trabajo, después este contrato y por último las Condiciones generales.

## Duración
El contrato dura desde la firma hasta que una de las partes lo termine, avisando por escrito con 30 días de antelación. Los encargos que estén en marcha se acaban según lo pactado, salvo que también se cancelen.

## Precio y pagos
El precio de cada encargo es cerrado y figura en su hoja, con los impuestos aparte. Si la hoja no dice otra cosa, se paga el 50 % al aceptarla y el 50 % antes de publicar o entregar. Los servicios mensuales se pagan por adelantado, en los cinco primeros días de cada mes, y duran doce meses como mínimo.

${C.pago}

## Retrasos en el pago
${C.mora}

## Venta de licencias y productos digitales
Cuando un encargo incluya la venta de una licencia, una plantilla u otro producto digital, la hoja indica qué se entrega, para cuántos usos y durante cuánto tiempo. La entrega se hace por medios digitales cuando está pagado. Salvo que la hoja diga otra cosa, la licencia permite usar el producto en el negocio del Cliente, pero no revenderlo.

## Lo que aporta el Cliente
${C.aporta}

## Revisiones y cambios
${C.revisiones}

## Entrega y conformidad
${C.entrega}

## Corrección de fallos
${C.garantia}

## De quién es el trabajo
Estas reglas se aplican a cada encargo por separado, una vez pagado.

${C.propiedad}

## Dominio y cuentas de otras empresas
${C.cuentas}

## Inteligencia artificial
${C.ia}

## Confidencialidad
${C.secreto}

## Protección de datos
${C.datos}

## Lo que no se puede garantizar
${C.promesas}

## Responsabilidad
${C.responsabilidad}

## Cancelar un encargo o el contrato
${C.cancelar}

## Independencia
El Estudio trabaja por su cuenta, con sus medios y su horario. Este contrato no crea una relación laboral ni una sociedad. El Estudio puede contar con colaboradores y responde de su trabajo ante el Cliente. Ninguna parte puede ceder el contrato a otra persona sin permiso escrito.

## Portafolio
${C.portafolio}

## Avisos
${C.avisos}

## Ley y juzgados
Se aplica la ley española. Antes de ir a juicio, las partes intentarán llegar a un acuerdo hablando durante 15 días. Si no lo consiguen, decidirán los juzgados de Madrid.

Las dos partes han leído el contrato, están de acuerdo y lo firman.

::firmas

---

# Anexo 1. Hoja de encargo
::datos-encargo

**Trabajo:** {{titulo}}

**Qué se hace**

::alcance

**Qué no está incluido**

::excluye

**Precio y pagos**

::lineas
::totales
::pagos

**Plazo:** {{plazo}}.

Este encargo se rige por el contrato marco firmado entre las partes.

::firmas` },

{ id: 'contrato-mantenimiento', sello: 1, grupo: 'Contratos', n: 'Contrato mensual (mantenimiento)', t: 'Contrato de servicio mensual', nota: 'Para mantenimiento, posicionamiento o cualquier servicio que se repite cada mes.', clausulas: 1, md: `
En {{lugar}}, a {{fecha_contrato}}.

${ID}

## Qué incluye cada mes
::mensual

Lo que no aparece en esta lista se presupuesta aparte y se hace solo si el Cliente lo aprueba. Las horas que no se usan en un mes no pasan al siguiente.

## Precio y pago
El precio es de {{precio_mes}}. Se paga por adelantado, en los cinco primeros días de cada mes y, como muy tarde, el último día de ese mes. Si el servicio empieza a mitad de mes, se paga la parte proporcional. La cuota se paga aunque un mes el Cliente no pida nada: cubre que el Estudio esté disponible y mantenga la web.

${C.pago}

## Duración y permanencia
{{#emp}}El contrato empieza el {{mes_inicio}} y tiene una **permanencia de doce meses**, hasta el {{mes_fin}}. El precio mensual está calculado para ese tiempo.

Si el Cliente termina antes, paga de una vez las mensualidades que falten hasta esa fecha. Es el precio acordado por salir antes, y no se paga si la causa es un incumplimiento importante del Estudio que no se ha arreglado en 15 días desde que se le pidió por escrito.

Al acabar los doce meses, el contrato se renueva por otros doce con las mismas reglas, salvo que una de las partes avise por escrito con 30 días de antelación.{{/emp}} {{#par}}Si el Cliente es un particular, el contrato empieza el {{mes_inicio}} y no tiene permanencia, porque la ley no permite penalizar la baja. Puede darse de baja con un simple mensaje y recupera la parte del mes que no haya usado.{{/par}}

El Estudio puede terminarlo avisando por escrito con 30 días de antelación. En ese caso el Cliente no paga los meses que falten.

## Cambio de precio
El precio no cambia durante los primeros doce meses. Después, el Estudio puede actualizarlo una vez al año, avisando por escrito con 45 días de antelación. Si el Cliente no está de acuerdo, puede decidir no renovar.

## Cuándo respondo
El Estudio responde a las peticiones en {{respuesta}}. Si la web deja de funcionar por algo que depende del Estudio, lo atiende con prioridad. No es un servicio de guardia de 24 horas.

## Retrasos en el pago
${C.mora}

## Qué pasa al terminar
El dominio y las cuentas del Cliente siguen siendo suyos y el Estudio le devuelve siempre sus accesos. Cuando está pagado todo lo pendiente, le entrega también la última copia que tenga de su web y borra los datos. El traslado a otro proveedor o la ayuda a otra persona se presupuesta aparte.

## Accesos
El Cliente da los accesos necesarios por un medio seguro y puede quitarlos cuando quiera. El Estudio los usa solo para este servicio.

## Confidencialidad
${C.secreto}

## Protección de datos
${C.datos}

## Lo que no se puede garantizar
${C.promesas}

## Responsabilidad
${C.responsabilidad}

{{#par}}## Derecho a echarse atrás
${C.desistir}{{/par}}

## Avisos
${C.avisos}

## Ley y juzgados
Se aplica la ley española. {{#emp}}Si el Cliente es empresa o profesional, decidirán los juzgados de Madrid.{{/emp}} {{#par}}Si el Cliente es un particular, decidirán los juzgados de su domicilio.{{/par}}

::firmas` },

{ id: 'condiciones', grupo: 'Antes de empezar', n: 'Condiciones generales', t: 'Condiciones generales de contratación', nota: 'Van siempre con el presupuesto.', clausulas: 1, md: `
Estas condiciones se aplican a los trabajos que hace **{{yo_nombre}}** ({{yo_marca}}), con NIF {{yo_nif}} y domicilio en {{yo_domicilio}}. Correo: {{yo_email}}. Teléfono: {{yo_tel}}. Lo que diga tu presupuesto o tu contrato manda sobre este texto.

## Presupuesto
Antes de empezar recibes un presupuesto que dice qué se hace, cuánto cuesta, cuándo estará y qué no está incluido. Vale durante el tiempo que indica. El trabajo empieza cuando lo aceptas por escrito y haces el primer pago. Sirve un correo o un mensaje de WhatsApp.

## Precio e impuestos
El precio es cerrado y los impuestos se indican aparte. Nada se añade a la factura sin tu visto bueno por escrito{{#emp}}, salvo el recargo si un pago llega tarde{{/emp}}.

## Pagos
Si el presupuesto no dice otra cosa, los trabajos de hasta 1.000 € se pagan el 50 % al aceptar y el 50 % antes de publicar. Los de más de 1.000 €, el 40 % al aceptar, el 30 % al aprobar el diseño y el 30 % antes de publicar. Los servicios mensuales se pagan por adelantado, en los cinco primeros días del mes.

**Todo pago tiene una fecha límite: la que indica la factura y, como muy tarde, el último día del mes en que se emite.** Pagar en varias partes no cambia el precio total ni retrasa las demás partes.

Se paga por transferencia, con una factura por cada pago. La ley no permite pagar en efectivo trabajos de 1.000 € o más. La cuenta no cambia sin avisarte por teléfono: si recibes un mensaje con otra cuenta, llámame antes de pagar.

## Retrasos en el pago
{{#emp}}Si contratas como empresa o profesional, cada pago que llegue tarde lleva un **recargo fijo de ${RECARGO}** por gastos de gestión y de cobro, además del interés de demora de la Ley 3/2004. El recargo ya incluye los 40 € que fija esa ley y no sustituye al pago pendiente. Si reclamar la deuda cuesta más, pagas también los gastos que se justifiquen. Si pagas en varias partes y una sigue sin pagar 15 días después de reclamártela por escrito, puedo pedirte de una vez todo lo que falte.{{/emp}} {{#par}}A los particulares se les aplica solo el interés legal del dinero, desde que se reclama por escrito.{{/par}}

Si un pago sigue pendiente cinco días después de recordártelo, puedo parar el trabajo o el servicio mensual hasta recibirlo, y el plazo se mueve los mismos días.

## Servicios mensuales
{{#emp}}El mantenimiento, el posicionamiento y los demás servicios mensuales tienen una **permanencia de doce meses** para empresas y profesionales. Si te vas antes, pagas las mensualidades que falten, salvo que la causa sea un incumplimiento importante mío que no arregle en 15 días. Después se renuevan por otros doce meses si nadie avisa con 30 días.{{/emp}} {{#par}}Si eres particular, no tienen permanencia: puedes darte de baja cuando quieras.{{/par}}

## Plazos y lo que necesito de ti
El plazo cuenta desde que aceptas, pagas el primer importe y me entregas lo necesario para empezar: textos, fotos, logotipo o accesos. Si ese material o tus respuestas se retrasan, el plazo se mueve en la misma medida, pero no los pagos. Tienes que tener permiso para usar lo que me entregas.

## Revisiones y cambios
Ves el avance en un enlace. El precio incluye {{rondas}} rondas de cambios en cada fase, salvo que el presupuesto diga otro número. Las que no se usan no se descuentan. Lo que no estaba previsto, y volver a algo que ya habías aprobado, se presupuesta antes de hacerlo. Los detalles están en la Política de cambios, revisiones y cancelaciones.

## Entrega y publicación
Cuando el trabajo está terminado, tienes {{dias_conformidad}} días laborables para revisarlo. {{#emp}}Si eres empresa o profesional y no dices nada, te lo recuerdo por escrito; cinco días laborables después, o si ya lo estás usando, se da por entregado y conforme.{{/emp}} Se publica en tu dominio cuando está pagado el último importe previsto. El dominio y las cuentas se contratan a tu nombre siempre que el proveedor lo permita.

## Garantía
Durante {{garantia}} días desde la publicación corrijo sin coste los fallos del trabajo entregado. No son fallos los cambios de gusto, las novedades ni los problemas causados por otras personas o programas. {{#emp}}Tampoco se cubre lo que hayáis modificado tú u otra persona, y queda en espera mientras haya pagos vencidos.{{/emp}} {{#par}}Si eres particular, conservas además la garantía legal que te corresponda.{{/par}}

## De quién es el trabajo
Lo que aportas sigue siendo tuyo. Hasta que esté todo pagado, lo que hago sigue siendo mío. Cuando está todo pagado, recibes en exclusiva los derechos de explotación de lo creado expresamente para ti (reproducción, distribución, comunicación pública y transformación), para todo el mundo y por el tiempo máximo que permite la ley. Las herramientas y piezas de código que uso en varios trabajos, y las de otras empresas, las puedes usar dentro del tuyo sin exclusiva y según su licencia.

## Gastos de otras empresas
El dominio, el alojamiento, el correo, las licencias o los anuncios se pagan aparte. El presupuesto los indica para que sepas qué pagas a quién. No respondo de las subidas de precio ni de los cortes que decidan esas empresas.

## Inteligencia artificial
Puedo usar herramientas de inteligencia artificial como ayuda y reviso siempre el resultado. No introduzco en ellas datos personales ni información confidencial tuya sin tu permiso.

## Lo que no se puede garantizar
${C.promesas.replace('El Estudio se compromete', 'Me comprometo').replace('No puede garantizar', 'No puedo garantizar').replace('recomiende al Cliente', 'te recomiende')}

## Responsabilidad
{{#emp}}Si contratas como empresa o profesional, mi responsabilidad total se limita a lo que hayas pagado por ese trabajo y no incluye los beneficios que se dejen de ganar, salvo mala fe, negligencia grave o cuando la ley no permita ese límite.{{/emp}} {{#par}}Si contratas como particular, respondo según la ley de consumidores, sin límites añadidos.{{/par}}

## Cancelaciones
Cualquiera de los dos puede parar el trabajo por escrito. Pagas lo hecho hasta ese momento y, cuando está pagado, te lo entrego. {{#emp}}Si cancelas tú y contratas como empresa o profesional, el primer pago no se devuelve.{{/emp}} {{#par}}Si has pagado de más, te devuelvo la diferencia.{{/par}} {{#par}}Si eres particular y contratas a distancia, tienes 14 días para echarte atrás sin dar motivos.{{/par}} El cálculo está en la Política de cambios, revisiones y cancelaciones.

## Confidencialidad y datos
Guardo en secreto la información no pública que me des y uso tus datos para hacer el trabajo, cobrar y cumplir la ley. Está explicado en ibraguimovstudio.com/legal/privacidad. Si el trabajo me obliga a acceder a datos de tus clientes, firmamos el anexo de protección de datos.

## Portafolio
Puedo enseñar el resultado público en mi portafolio y en mis redes. Si no quieres, dímelo por escrito, ahora o más adelante.

## Reclamaciones y ley aplicable
Si algo no va bien, escríbeme a {{yo_email}} y te respondo en 15 días como máximo. Se aplica la ley española. {{#par}}Los particulares pueden acudir a los juzgados de su domicilio.{{/par}} {{#emp}}Para empresas y profesionales, decidirán los juzgados que correspondan según la ley.{{/emp}}

*Versión del 22 de diciembre de 2026.*` },

{ id: 'politica', grupo: 'Antes de empezar', n: 'Política de cambios y cancelaciones', t: 'Política de cambios, revisiones y cancelaciones', nota: 'Va siempre con el presupuesto.', md: `
## Revisiones incluidas
Tienes {{rondas}} rondas de cambios en cada fase. Una ronda es una lista de cambios que me envías de una vez. Con una lista completa vamos más rápido que con mensajes sueltos.

| Entra en una ronda | No entra y se presupuesta |
| --- | --- |
| Cambiar textos, fotos, colores o el orden de lo acordado | Añadir páginas, funciones o idiomas |
| Ajustar un diseño que aún no has aprobado | Rehacer un diseño que ya aprobaste |
| Corregir un fallo mío, que además no gasta ronda | Cambiar la idea del proyecto |

Las rondas que no uses no se descuentan ni se guardan para otro trabajo. Los cambios que llegan después de agotarlas se cobran por horas.

## Cambios que no estaban previstos
1. Me cuentas qué necesitas.
2. Te digo por escrito cuánto cuesta y cuántos días añade.
3. Si lo apruebas por escrito, lo hago. Si no, seguimos con lo acordado.

Si necesitas rondas o ajustes sueltos fuera del presupuesto, la hora cuesta **{{hora_txt}} más impuestos**, y siempre te digo antes cuántas harán falta.

## Si el proyecto se queda parado
| Tiempo sin respuesta tuya | Qué pasa |
| --- | --- |
| 15 días | Te escribo para saber si seguimos |
| 30 días | El proyecto queda en pausa. Lo ya hecho se factura y acordamos una fecha nueva al volver |
| 90 días | Te aviso por escrito y, si en 15 días no respondes, se cierra y hacemos cuentas como en una cancelación |

## Si quieres cancelar
Escríbeme y paro ese mismo día. Pagas lo que esté hecho:

${C.fases}

{{#emp}}- **El primer pago no se devuelve** a empresas y profesionales, aunque canceles antes de empezar: reserva mi agenda y cubre la preparación. Si lo hecho vale más, pagas la diferencia.
{{/emp}}{{#par}}- Si eres particular y cancelas antes de que empiece, te devuelvo todo lo que hayas pagado.
{{/par}}- Si una fase está a medias, se cuenta la parte hecha.
- Lo que hayas pagado de más te lo devuelvo en 14 días. Si has pagado de menos, te mando una factura por lo que falta y la pagas antes de acabar el mes.
- Los gastos de otras empresas que ya se hayan contratado con tu permiso, como el dominio, no se devuelven.
- Te entrego lo que esté hecho cuando está pagado.

{{#emp}}**Ejemplo para una empresa:** un trabajo de 1.000 € más impuestos, con 500 € ya pagados. Si cancelas con el diseño aprobado, lo hecho son 400 €: no pagas nada más y los 500 € no se devuelven. Si cancelas con el trabajo terminado y sin publicar, lo hecho son 800 €: pagas los 300 € que faltan, más su IVA.{{/emp}}

{{#par}}**Ejemplo para un particular:** un trabajo de 1.000 € más impuestos, con 500 € ya pagados, que se cancela con el diseño aprobado. Lo hecho son 400 €, así que te devuelvo 100 € más su IVA.{{/par}}

## Si cancelo yo
Te aviso por escrito, te entrego lo hecho y te devuelvo lo que hayas pagado por lo que falte. Si es por un fallo mío, no pagas las partes que no te sirvan.

## Servicios mensuales
{{#emp}}Para empresas y profesionales tienen una **permanencia de doce meses**. Si te das de baja antes, pagas de una vez las mensualidades que falten. No las pagas si la causa es un incumplimiento importante mío que no arregle en 15 días. El mes empezado no se devuelve. Al acabar los doce meses se renuevan por otros doce, salvo que avises con 30 días.{{/emp}} {{#par}}Los particulares no tienen permanencia: pueden darse de baja cualquier día y recuperan la parte del mes que no usen.{{/par}}

## Si un pago se retrasa
{{#emp}}Cada pago que llegue después de su fecha límite lleva un recargo fijo de ${RECARGO} para empresas y profesionales, además del interés de demora de la Ley 3/2004.{{/emp}} {{#par}}A los particulares se les aplica solo el interés legal del dinero.{{/par}} Cinco días después de recordártelo por escrito puedo parar el trabajo o el servicio.

## Reuniones
Si no puedes venir a una reunión, avísame con 24 horas y la cambiamos sin coste.

{{#par}}## Si contratas como particular
Además de todo lo anterior, tienes 14 días naturales para echarte atrás sin dar motivos. Está explicado en el Anexo para particulares.{{/par}}

*Versión del 22 de diciembre de 2026.*` },

{ id: 'particulares', grupo: 'Antes de empezar', n: 'Anexo para particulares', t: 'Anexo para particulares', nota: 'Solo si el cliente no es empresa ni autónomo.', par: 1, md: `
## 1. Derecho de desistimiento
Tiene usted derecho a desistir del presente contrato en un plazo de 14 días naturales sin necesidad de justificación. El plazo expirará a los 14 días naturales del día de la celebración del contrato.

Para ejercerlo, deberá notificarnos su decisión a través de una declaración inequívoca, por ejemplo una carta o un correo electrónico, a: {{yo_nombre}} ({{yo_marca}}), {{yo_domicilio}}, teléfono {{yo_tel}}, correo {{yo_email}}. Podrá utilizar el formulario del punto 3, aunque su uso no es obligatorio. Basta con que envíe la comunicación antes de que venza el plazo.

**Consecuencias.** Le devolveremos todos los pagos recibidos sin ninguna demora indebida y, en todo caso, a más tardar 14 días naturales a partir de la fecha en la que se nos informe de su decisión. Usaremos el mismo medio de pago que usted empleó, salvo que nos diga otra cosa, y sin ningún gasto para usted.

Si usted ha solicitado que la prestación de servicios dé comienzo durante el período de desistimiento, nos abonará un importe proporcional a la parte ya prestada del servicio en el momento en que nos haya comunicado su desistimiento, en relación con el objeto total del contrato.

## 2. Petición para empezar ya
*Márcalo y fírmalo solo si quieres que el trabajo empiece antes de que pasen los 14 días.*

☐ Pido que el trabajo «{{titulo}}» empiece durante el plazo de desistimiento.

☐ Sé que, si me echo atrás después, pagaré la parte proporcional que ya esté hecha, y que perderé el derecho de desistimiento cuando el servicio se haya ejecutado por completo.

::firma-cliente

---

## 3. Formulario de desistimiento
*Solo debe cumplimentar y enviar este formulario si desea desistir del contrato.*

A la atención de {{yo_nombre}} ({{yo_marca}}), {{yo_domicilio}}, {{yo_email}}:

Por la presente le comunico que desisto de mi contrato de prestación del siguiente servicio: {{v:Servicio contratado}}

Contratado el: {{v:Fecha}}

Nombre: {{v:Nombre y apellidos}}

Domicilio: {{v:Domicilio completo}}

Fecha: {{v:Fecha}}

Firma (solo si se presenta en papel):

::hueco-firma` },

{ id: 'ficha', grupo: 'Antes de empezar', n: 'Ficha de datos del cliente', t: 'Datos para el presupuesto y la factura', nota: 'La rellena el cliente y te la devuelve.', md: `
Rellena estos datos y devuélveme la hoja, o respóndeme con ellos en un mensaje. Los uso solo para el presupuesto, el contrato y la factura.

## Quién contrata
::ficha

## Para la factura
- ☐ Empresa
- ☐ Autónomo o autónoma
- ☐ Particular
- ☐ Estoy obligado a practicar retención de IRPF

Si eres empresa de otro país de la Unión Europea, pon tu número de IVA intracomunitario en el NIF.

## A quién escribo
::ficha2

*Responsable de los datos: {{yo_nombre}} ({{yo_marca}}). Puedes pedir verlos, corregirlos o borrarlos en {{yo_email}}. Más información en ibraguimovstudio.com/legal/privacidad.*` },

{ id: 'cambio', grupo: 'Durante el trabajo', n: 'Solicitud de cambio', nota: 'Antes de hacer algo que no estaba en el presupuesto.', t: 'Solicitud de cambio', sub: '{{titulo}}', md: `
::datos-cambio

## Qué se añade o se cambia
{{cam_texto}}

## Cómo afecta
| Precio del cambio | Días que añade al plazo |
| --- | --- |
| {{precio_cambio}} | {{cam_dias}} |

Se paga {{cam_pago}}.

El resto del presupuesto {{pre_num}} no cambia. El cambio se empieza cuando el Cliente lo aprueba por escrito o firma aquí.

::firma-cliente` },

{ id: 'entrega', sello: 1, grupo: 'Durante el trabajo', n: 'Acta de entrega', nota: 'Al publicar. La firmáis los dos.', t: 'Acta de entrega y conformidad', sub: '{{titulo}}', md: `
::datos-entrega

## Qué se entrega
::alcance

## Dirección y cuentas
| Qué | Dónde está | A nombre de |
| --- | --- | --- |
| Web o aplicación | {{ent_url}} | {{cli_nombre}} |
| Dominio | {{v:Empresa}} | {{v:Titular}} |
| Alojamiento | {{v:Empresa}} | {{v:Titular}} |
| Correo y otras cuentas | {{v:Empresa}} | {{v:Titular}} |

*Las contraseñas no se escriben aquí. Se entregan por un medio seguro y el Cliente las cambia al recibirlas.*

## Conformidad
El Cliente ha revisado el trabajo y confirma que corresponde a lo acordado en el presupuesto {{pre_num}}.

Pendiente, si hay algo: {{ent_pendiente}}

La corrección gratuita de fallos dura {{garantia}} días, hasta el **{{ent_garantia}}**.

::firmas` },

{ id: 'datos', sello: 1, grupo: 'Contratos', n: 'Anexo de protección de datos', t: 'Anexo de protección de datos', sub: 'Según el artículo 28 del Reglamento General de Protección de Datos', nota: 'Solo si vas a ver datos de los clientes de tu cliente.', clausulas: 1, md: `
En {{lugar}}, a {{fecha_contrato}}.

${ID} El Cliente es el **responsable** de los datos y el Estudio, el **encargado** que los trata por su cuenta.

## Qué datos y para qué
| | |
| --- | --- |
| Para qué se accede | {{dat_fin}} |
| De quién son los datos | {{dat_quien}} |
| Qué datos son | {{dat_tipos}} |
| Qué se hace con ellos | Consultarlos, guardarlos, corregir errores y hacer copias, solo lo necesario |
| Cuánto tiempo | Mientras dure el trabajo «{{titulo}}» |

El Cliente no entregará datos de salud, ideología, religión, origen, vida sexual, biometría ni condenas sin avisar antes, para acordar medidas especiales.

## A qué se compromete el Estudio
- Tratar los datos solo según las instrucciones escritas del Cliente, también si hay que enviarlos fuera de Europa. Si cree que una instrucción incumple la ley, se lo dirá.
- Guardar secreto y hacer que lo guarde quien trabaje con él.
- Aplicar las medidas de seguridad de la cláusula 4.
- Ayudar al Cliente a responder a quien pida ver, corregir, borrar, limitar, oponerse o llevarse sus datos. Si recibe una petición, se la pasa en dos días laborables.
- Ayudarle también con los avisos por fallos de seguridad, las evaluaciones de impacto y las consultas a la autoridad.
- Avisar de cualquier fallo de seguridad que afecte a los datos sin demora y, como máximo, en 48 horas desde que lo conozca, con lo que se sepa en ese momento.
- Dar al Cliente la información necesaria para demostrar que cumple y permitir auditorías razonables, avisadas con 15 días.

## Otras empresas que intervienen
El Cliente autoriza a estas empresas, necesarias para el trabajo:

::subencargados

Si hace falta añadir o cambiar alguna, el Estudio avisa con 15 días y el Cliente puede oponerse. El Estudio les exige por contrato las mismas obligaciones y responde de ellas ante el Cliente. Si alguna trata datos fuera del Espacio Económico Europeo, lo hace con las garantías que exige el RGPD.

## Medidas de seguridad
- Conexiones cifradas y contraseñas únicas, con verificación en dos pasos cuando el servicio la permita.
- Acceso solo para quien lo necesita y solo mientras lo necesita.
- Equipos actualizados y protegidos.
- Copias de seguridad cuando el trabajo incluya guardar los datos.
- Datos de ejemplo, y no reales, para las pruebas siempre que sea posible.

## Al terminar
El Estudio devuelve o borra los datos, según elija el Cliente, en un máximo de 30 días, incluidas las copias. Solo conserva, bloqueado, lo que la ley le obligue a guardar.

## A qué se compromete el Cliente
Tener derecho a tratar esos datos, haber informado a sus dueños y dar al Estudio solo los que hagan falta.

::firmas` },

{ id: 'factura', grupo: 'Cobrar', n: 'Factura', nota: 'Una por cada pago, también por el primero.', t: 'Factura', sello: 1, md: `
::datos-factura

::lineas-factura
::cierre-factura

::menciones

::solo-sello` },

{ id: 'solicitud', grupo: 'Cobrar', n: 'Solicitud de pago', nota: 'Para pedir un pago cuando todavía no puedes hacer la factura.', t: 'Solicitud de pago', sello: 1, md: `
::datos-solicitud

::lineas-factura
::cierre-solicitud

{{cob_pendiente}}

**Este documento pide un pago y no es una factura.** La factura se entrega aparte.

::solo-sello` },

{ id: 'acuerdo', sello: 1, grupo: 'Cobrar', n: 'Acuerdo de pago en plazos', nota: 'Cuando un cliente te paga por partes un trabajo ya hecho. Lo firmáis los dos.', t: 'Acuerdo de pago en plazos', sub: '{{titulo}}', clausulas: 1, md: `
En {{lugar}}, a {{fecha_contrato}}.

${ID}

## Qué trabajo se paga
El Estudio ha hecho para el Cliente este trabajo: **{{titulo}}**. Comprende:

::alcance

El Cliente lo ha recibido, lo ha revisado y está conforme con él.

## Precio y fechas de pago
El precio total es de {{precio}}. A petición del Cliente, se paga en estas partes:

::plazos

El Cliente reconoce que debe las partes que figuran como pendientes. Pagar en varias partes es una facilidad del Estudio, sin intereses mientras se cumplan las fechas, y no cambia el precio total. Cada pago tiene que llegar, como muy tarde, en la fecha indicada.

## Retrasos en el pago
${C.mora}

## De quién es el trabajo
Los derechos sobre el diseño, los textos, las imágenes y el código creados para este trabajo pasan al Cliente cuando está pagado todo el precio. Hasta entonces, el Estudio le permite usarlo y tenerlo publicado mientras los pagos estén al día. {{#emp}}Si un pago sigue pendiente 15 días después de reclamarlo por escrito, el Estudio puede retirar la publicación hasta que se pague, sin borrar nada.{{/emp}}

## Servicio mensual
El mantenimiento va en su propio contrato y se paga aparte. Dejar ese servicio no cambia los pagos de este acuerdo.

## Avisos
${C.avisos}

## Ley y juzgados
Se aplica la ley española. {{#emp}}Si el Cliente es empresa o profesional, decidirán los juzgados de Madrid.{{/emp}} {{#par}}Si el Cliente es un particular, decidirán los juzgados de su domicilio.{{/par}}

Las dos partes han leído el acuerdo, están conformes y lo firman.

::firmas` },

{ id: 'rectificativa', grupo: 'Cobrar', n: 'Factura rectificativa', nota: 'Para corregir una factura enviada o devolver dinero.', t: 'Factura rectificativa', sello: 1, md: `
::datos-rectificativa

::lineas-rectificativa
::totales-rectificativa

{{rec_nota}}

::menciones

::solo-sello` },

{ id: 'recibo', grupo: 'Cobrar', n: 'Recibo de pago', nota: 'Cuando ya has cobrado.', t: 'Recibo', sello: 1, md: `
::texto-recibo

::importe-recibo

::detalle-recibo

{{cob_pendiente}}

Este recibo confirma el pago y no es una factura.

::firma-estudio` },

{ id: 'retencion', sello: 1, grupo: 'Cobrar', n: 'Aviso de retención del 7 %', t: 'Comunicación del tipo de retención', nota: 'Solo si tu gestoría te confirma que te toca el 7 %.', emp: 1, md: `
En {{lugar}}, a {{fecha_contrato}}.

A la atención de {{cli_nombre}}, con NIF {{cli_nif}}:

Yo, {{yo_nombre}}, con NIF {{yo_nif}} y domicilio en {{yo_domicilio}}, comunico, a los efectos del artículo 95.1 del Reglamento del Impuesto sobre la Renta de las Personas Físicas (Real Decreto 439/2007, de 30 de marzo), que:

1. Inicié mi actividad profesional el {{v:Fecha de alta}}.
2. No ejercí ninguna actividad profesional en el año anterior a esa fecha.
3. Por eso, la retención aplicable a mis facturas es del **7 %** en el año de inicio y en los dos siguientes, es decir, hasta el 31 de diciembre de {{v:Año}}.

Te pido que conserves esta comunicación firmada, como establece la ley. Si algo cambia, te avisaré.

::firma-estudio` },
];

/** Cuándo, título, texto y en qué documentos se ofrece. */
export const MENSAJES: [grupo: string, n: string, texto: string, en: string][] = [
['Antes de empezar', 'Pedir información para el presupuesto', `Hola {{trato}}, gracias por escribirme. Para darte un precio cerrado necesito saber:

1. A qué te dedicas y en qué zona.
2. Qué necesitas que haga la web o la aplicación.
3. Si tienes ya textos, fotos y logotipo.
4. Si tienes dominio o web actual.
5. Para cuándo lo necesitas.

Con eso te paso el presupuesto por escrito.`, 'presupuesto'],
['Antes de empezar', 'Enviar el presupuesto', `Hola {{trato}}, te envío el presupuesto {{pre_num}}: {{titulo}}.

Son {{precio_corto}}, y estaría en {{plazo}}. Dentro tienes qué incluye, qué no y cuándo se paga.

Si te encaja, respóndeme «Acepto el presupuesto {{pre_num}}». Vale hasta el {{pre_valido}}. ¿Tienes alguna duda?`, 'presupuesto'],
['Antes de empezar', 'Preguntar qué le parece (a los 3 días)', `Hola {{trato}}, ¿has podido ver el presupuesto? Si algo no te cuadra, dímelo y lo miramos. También puedo quitar alguna parte para ajustar el precio.`, 'presupuesto'],
['Antes de empezar', 'Último aviso antes de que caduque', `Hola {{trato}}, el presupuesto {{pre_num}} vale hasta el {{pre_valido}}. Si quieres seguir adelante, dime algo antes y te reservo el hueco. Si has decidido otra cosa, también me ayuda saberlo. Gracias.`, 'presupuesto'],
['Antes de empezar', 'Pedir los datos de facturación', `Perfecto, {{trato}}. Para hacerte la factura necesito:

• Nombre completo o razón social
• NIF o CIF
• Dirección con código postal
• Correo donde quieres recibirla
• Si contratas como empresa, autónomo o particular

Los uso solo para el contrato y la factura.`, 'presupuesto factura ficha'],
['Cobrar', 'Enviar la factura', `Hola {{trato}}, te envío la factura {{fac_num}}, de {{fac_total}}. Vence el {{fac_vence}}.

Los datos para pagarla están en la propia factura. Pon su número como concepto, por favor. Gracias.`, 'factura'],
['Cobrar', 'Enviar la primera factura y el contrato', `Gracias por la confianza, {{trato}}. Te envío el contrato y la factura {{fac_num}}, de {{fac_total}}.

Los datos para pagarla están en la propia factura. Pon su número como concepto, por favor. En cuanto la reciba, empezamos.`, 'factura'],
['Cobrar', 'Confirmar que has cobrado', `Hola {{trato}}, he recibido tu pago de {{fac_total}}. Te adjunto el recibo. Muchas gracias.`, 'recibo factura solicitud'],
['Cobrar', 'Enviar la solicitud de pago', `Hola {{trato}}, te envío la solicitud de pago {{sol_num}}, de {{fac_total}}: {{concepto}}.

La fecha límite es el {{fac_vence}}. Pon el número como concepto, por favor. Gracias.`, 'solicitud'],
['Cobrar', 'Recordar la solicitud de pago', `Hola {{trato}}, sigue pendiente el pago {{sol_num}}, de {{fac_total}}, que vencía el {{fac_vence}}. ¿Me dices cuándo lo puedes hacer? Si ya está hecho, no tengas en cuenta este mensaje.`, 'solicitud'],
['Cobrar', 'Enviar el acuerdo de pago', `Hola {{trato}}, te paso por escrito lo que hablamos: el precio total y las fechas de cada pago. Si está todo bien, devuélvemelo firmado o respóndeme «Acepto el acuerdo de pago».`, 'acuerdo'],
['Cobrar', 'Enviar el contrato mensual', `Hola {{trato}}, te paso el contrato del servicio mensual, con lo que incluye, el precio y la duración. Si está todo bien, devuélvemelo firmado o respóndeme «Acepto el contrato mensual».`, 'contrato-mantenimiento'],
['Durante el trabajo', 'Pedir el material', `Hola {{trato}}, para empezar necesito que me mandes:

• Logotipo, en el mejor tamaño que tengas
• Fotos del negocio, del equipo o de los productos
• Textos o, si no los tienes, una nota de voz contándome qué haces
• Horario, dirección, teléfono y redes

Si me lo mandas todo esta semana, mantenemos la fecha.`, 'contrato-proyecto contrato-marco'],
['Durante el trabajo', 'Enseñar el avance', `Hola {{trato}}, ya puedes ver cómo va: [pega aquí el enlace]

Ábrelo en el móvil y en el ordenador, y mándame todos los cambios juntos en una lista. Si me respondes antes del [día], seguimos en plazo.`, 'contrato-proyecto'],
['Durante el trabajo', 'Piden algo que no estaba incluido', `Claro, {{trato}}, se puede hacer. No estaba en el presupuesto, así que te digo antes lo que supone: {{cam_base}} más impuestos y {{cam_dias}} más de plazo.

¿Lo añado o seguimos con lo acordado?`, 'cambio'],
['Cobrar', 'Trabajo terminado y último pago', `Hola {{trato}}, ya está terminado. Puedes revisarlo aquí: [pega aquí el enlace]

Si te parece bien, te mando la última factura, {{fac_num}}, de {{fac_total}}. En cuanto la reciba, lo publico en tu dominio.`, 'factura'],
['Cobrar', 'Recordar un pago (al día siguiente de vencer)', `Hola {{trato}}, te escribo por la factura {{fac_num}}, de {{fac_total}}, que vencía el {{fac_vence}}. Seguramente se te ha pasado. ¿Me dices cuándo la puedes pagar? Si ya lo has hecho, no tengas en cuenta este mensaje.`, 'factura'],
['Cobrar', 'Segundo recordatorio (a los 7 días)', `Hola {{trato}}, la factura {{fac_num}}, de {{fac_total}}, sigue pendiente desde el {{fac_vence}}. ¿Puedes pagarla esta semana? Si tienes algún problema, dímelo y buscamos una solución.

Mientras tanto tengo que parar el trabajo, y la fecha de entrega se moverá los mismos días.`, 'factura'],
['Cobrar', 'Último aviso (a los 15 días)', `Hola {{trato}}, no he recibido el pago de la factura {{fac_num}}, de {{fac_total}}, que venció el {{fac_vence}}.

Te pido que la pagues antes del [fecha, 7 días más]. {{#emp}}Si no, añadiré el recargo por retraso y el interés de demora que recogen las condiciones, y tendré que reclamarla por la vía legal.{{/emp}}{{#par}}Si no, tendré que reclamarla por la vía legal.{{/par}}

Prefiero arreglarlo hablando. Llámame al {{yo_tel}}.`, 'factura'],
['Después', 'Entregar el trabajo', `¡Ya está publicado, {{trato}}! Aquí lo tienes: {{ent_url}}

Te mando el acta de entrega y, por separado, los accesos. Durante {{garantia}} días corrijo sin coste cualquier fallo. Ha sido un gusto trabajar contigo.`, 'entrega'],
['Después', 'Pedir una opinión', `Hola {{trato}}, ¿qué tal va todo con la web? Si tienes un minuto, me ayudaría mucho que contaras tu experiencia aquí, sea buena o mala: https://ibraguimovstudio.com/opiniones

Se publica tal como la escribas.`, 'entrega recibo'],
['Después', 'Ofrecer el mantenimiento', `Hola {{trato}}, si quieres, me puedo encargar de que la web siga al día: actualizaciones, copias y pequeños cambios. Son {{mes_txt}} al mes más impuestos{{#emp}}, con un año de permanencia{{/emp}}. ¿Te paso los detalles?`, 'contrato-mantenimiento entrega'],
['Después', 'Responder a una cancelación', `Hola {{trato}}, entendido, paro hoy mismo. Hago la cuenta de lo que está hecho según la política de cancelaciones y te la mando con lo que corresponda devolver o pagar, junto con el trabajo hecho hasta ahora. Si más adelante quieres retomarlo, aquí estoy.`, 'contrato-proyecto contrato-marco contrato-mantenimiento politica rectificativa'],
];

export const GUIA = `
## El camino de cada cliente
| Momento | Qué le mandas | Qué esperas antes de seguir |
| --- | --- | --- |
| 1. Te escribe | Mensaje para pedir información | Que te cuente qué necesita |
| 2. Le das precio | Presupuesto, condiciones y política. Si es particular, también su anexo | «Acepto el presupuesto» por escrito |
| 3. Acepta | Ficha de datos, contrato y primera factura | Contrato firmado y primer pago |
| 4. Cobras | Recibo, y empiezas | Textos, fotos y accesos |
| 5. Trabajas | Enlace con el avance | Lista de cambios y aprobación del diseño |
| 6. Pide algo más | Solicitud de cambio | Su visto bueno antes de hacerlo |
| 7. Terminas | Última factura | El pago |
| 8. Publicas | Acta de entrega y accesos | Conformidad firmada |
| 9. Después | Petición de opinión y oferta mensual | |

## Cuánto y cuándo se cobra
| Tipo de trabajo | Al aceptar | A mitad | Antes de publicar |
| --- | --- | --- | --- |
| Hasta 1.000 € | 50 % | | 50 % |
| Más de 1.000 € | 40 % | 30 % al aprobar el diseño | 30 % |
| Muy pequeño, de un día o dos | 100 % | | |
| Servicio mensual, un año como mínimo | Por adelantado, del día 1 al 5 | | |

Todo se paga, como muy tarde, el último día del mes. Tres reglas que te protegen:

- **Sin aceptación escrita y primer pago, no se empieza.**
- **Sin último pago, no se publica en su dominio.**
- **Sin visto bueno, no se hace nada que no estuviera en el presupuesto.**

## Qué contrato usar
| Si el cliente… | Usa |
| --- | --- |
| Encarga un trabajo pequeño | Basta el presupuesto aceptado, con las condiciones |
| Encarga una web o una aplicación | Contrato de proyecto |
| Es una empresa que te encargará varios trabajos | Contrato marco, y una hoja de encargo por trabajo |
| Quiere mantenimiento o posicionamiento cada mes | Contrato de servicio mensual |
| Te paga por partes un trabajo ya hecho | Acuerdo de pago en plazos |
| Te da acceso a datos de sus clientes | Añade el anexo de protección de datos |
| Es un particular | Añade el anexo para particulares |

## Si un cliente se retrasa
- **A empresas y autónomos:** ${RECARGO} por cada pago que llegue tarde, más el interés de demora. Solo puedes pedir los ${RECARGO} si antes aceptó tus condiciones o firmó el contrato. Si no aceptó nada, la ley te da 40 € y el interés.
- **A particulares:** solo el interés legal. Una penalización fija o una permanencia no valdrían ante un juez.
- **La permanencia de un año** vale para empresas y autónomos que la hayan firmado.

## Si todavía no estás de alta
Mientras en «Mis datos» ponga que no estás de alta en Hacienda, el panel no deja terminar facturas.

- **Puedes** preparar facturas en borrador, enviar una solicitud de pago y dar un recibo de lo que cobras.
- **No puedes** hacer una factura ni cobrar IVA.
- Lo que cobras hay que declararlo igual. Ni el recibo ni la solicitud sustituyen a la factura, y una empresa te la va a pedir.
- El alta en Hacienda se hace con el modelo 036, antes de empezar la actividad. Habla cuanto antes con una gestoría y llévale los trabajos que ya has cobrado.

## Cómo se hace una factura
- **Una por cada pago**, también por el primero. Cobrar un anticipo obliga a facturarlo con su IVA.
- **Números seguidos y sin saltos:** F2026-001, F2026-002… El panel pone el siguiente y cambia de año solo.
- **A particulares**, el mismo día que cobras o terminas. **A empresas**, antes del día 16 del mes siguiente.
- **Nunca se borra ni se cambia** una factura enviada. Si hay un error o una devolución, haces una rectificativa, con su propia serie: R2026-001.
- **El recibo** confirma que has cobrado. No sustituye a la factura.

| Quién es el cliente | IVA | Retención de IRPF |
| --- | --- | --- |
| Empresa o autónomo de España | 21 % | La que te corresponda: 15 %, 7 % o ninguna |
| Particular de España | 21 % | No |
| Empresa de otro país de la UE | No, con la mención «inversión del sujeto pasivo» | No |
| Empresa de fuera de la UE | No, con la mención de no sujeta | No |

Para facturar sin IVA a empresas de la UE, las dos tenéis que estar en el registro de operadores intracomunitarios. Si el cliente es un particular de otro país, o está en Canarias, Ceuta o Melilla, pregunta antes a tu gestoría.

## Antes de tu primera factura
Comprueba esto con tu gestoría, porque depende de cómo estés dado de alta:

- ☐ Alta en Hacienda y en autónomos, con la actividad correcta.
- ☐ Qué retención te toca. La general para profesionales es el 15 %; quien empieza puede tener el 7 % ese año y los dos siguientes, y hay actividades sin retención.
- ☐ Qué impuestos presentas cada tres meses.
- ☐ Alta como operador intracomunitario, si vas a tener clientes en Europa.

Un consejo: en cuanto cobres, aparta el IVA. No es tuyo, se lo guardas a Hacienda.

## Lo que dice la ley hoy
- **Efectivo:** no se puede pagar en efectivo un trabajo de 1.000 € o más, aunque se divida en varios pagos.
- **Programas de facturación (Verifactu):** los autónomos tienen hasta el 6 de octubre de 2028. Antes de esa fecha hay que adaptar este panel.
- **Factura electrónica entre empresas:** para autónomos empieza en octubre de 2028. Hasta entonces, vale el PDF.
- **Guardar papeles:** conserva presupuestos, contratos y facturas seis años.

Comprobado el 22 de diciembre de 2026 en el BOE y en la web de la Agencia Tributaria.

## Cómo guardarlo
El panel guarda todos los documentos. Aun así, descarga una copia cada trimestre desde «Mis datos» y guarda los contratos firmados y el mensaje en el que cada cliente acepta.
`;
