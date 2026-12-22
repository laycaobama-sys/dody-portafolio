/** Las casillas de cada documento: cómo se llaman, en qué documentos salen y cómo se rellenan. El servidor solo acepta estas. */
import type { Tipo } from './cuentas';

export interface Casilla { k: string; n: string; t?: 'area' | 'fecha' | 'numero' | 'lineas' | 'que' | 'sugerencia' | 'correo' | 'tel'; o?: [string, string][]; p?: string; media?: 1; de?: 'cliente' }
export interface Apartado { n: string; en: Tipo[]; c: Casilla[]; plegado?: 1 }

const TRABAJO: Tipo[] = ['contrato-proyecto', 'contrato-marco'], CONTRATOS: Tipo[] = [...TRABAJO, 'contrato-mantenimiento', 'acuerdo', 'datos', 'retencion'];
const CLIENTES: Tipo[] = ['presupuesto', 'factura', 'rectificativa', 'recibo', 'solicitud', ...CONTRATOS, 'particulares', 'cambio', 'entrega'];
const PAGOS: [string, string][] = ['Transferencia', 'Bizum', 'Tarjeta', 'Efectivo', 'Ya pagada'].map((x) => [x, x]);

export const APARTADOS: Apartado[] = [
  { n: 'Cliente', en: CLIENTES, c: [
    { k: 'cli_nombre', n: 'Nombre o empresa', de: 'cliente', p: 'Si ya lo tienes guardado, se rellena solo.' },
    { k: 'cli_tipo', n: 'Qué es', o: [['', 'Elige…'], ['empresa', 'Empresa o autónomo de España'], ['particular', 'Particular'], ['ue', 'Empresa de otro país de la UE'], ['fuera', 'Empresa de fuera de la UE']] },
    { k: 'cli_nif', n: 'NIF o CIF', media: 1 }, { k: 'cli_contacto', n: 'Persona de contacto', media: 1 },
    { k: 'cli_domicilio', n: 'Dirección completa' }, { k: 'cli_email', n: 'Correo', t: 'correo', media: 1 }, { k: 'cli_tel', n: 'Teléfono', t: 'tel', media: 1 } ] },
  { n: 'Motivo e importe', en: ['rectificativa'], c: [
    { k: 'rec_de', n: 'Factura que corriges', media: 1 }, { k: 'rec_de_f', n: 'Fecha de esa factura', t: 'fecha', media: 1 }, { k: 'rec_motivo', n: 'Por qué la corriges' }, { k: 'rec_imp', n: 'Importe que devuelves, sin IVA', t: 'numero', media: 1 }, { k: 'rec_fecha', n: 'Fecha', t: 'fecha', media: 1 } ] },
  { n: 'Qué cobras', en: ['factura', 'recibo', 'solicitud'], c: [{ k: 'fac_que', n: 'Qué cobras', t: 'que' }, { k: 'lineas', n: 'Conceptos, sin IVA', t: 'lineas' }, { k: 'dto', n: 'Descuento en %', t: 'numero', media: 1 }] },
  { n: 'Trabajo y precio', en: ['presupuesto', ...TRABAJO, 'entrega'], c: [
    { k: 'tipo', n: 'Empezar con una plantilla', t: 'sugerencia' }, { k: 'titulo', n: 'Nombre del trabajo' }, { k: 'alcance', n: 'Qué incluye', t: 'area', p: 'Una cosa por línea.' }, { k: 'lineas', n: 'Precio, sin IVA', t: 'lineas' }, { k: 'dto', n: 'Descuento en %', t: 'numero', media: 1 }, { k: 'plazo', n: 'Plazo', media: 1, p: 'Por ejemplo: 4 semanas' },
    { k: 'plan', n: 'Cómo se paga', o: [['', 'El recomendado para ese precio'], ['50-50', '50 % y 50 %'], ['40-30-30', '40 %, 30 % y 30 %'], ['100', 'Todo al aceptar']] }, { k: 'excluye', n: 'Qué no incluye', t: 'area' }, { k: 'terceros', n: 'Gastos de otras empresas', t: 'area', p: 'Uno por línea: qué es | precio | a quién se paga' } ] },
  { n: 'Trabajo y pagos', en: ['acuerdo'], c: [{ k: 'titulo', n: 'Nombre del trabajo' }, { k: 'alcance', n: 'Qué has hecho', t: 'area', p: 'Una cosa por línea.' }, { k: 'lineas', n: 'Precio total, sin IVA', t: 'lineas' }, { k: 'plazos', n: 'En qué partes se paga', t: 'area', p: 'Una por línea: fecha límite | importe | pagado o pendiente' }] },
  { n: 'Servicio mensual', en: ['contrato-mantenimiento'], c: [{ k: 'titulo', n: 'Nombre del servicio' }, { k: 'mes_imp', n: 'Precio al mes, sin IVA', t: 'numero', media: 1 }, { k: 'mes_desde', n: 'Empieza el', t: 'fecha', media: 1 }, { k: 'mes_incluye', n: 'Qué incluye cada mes', t: 'area', p: 'Una cosa por línea.' }, { k: 'respuesta', n: 'Respondes en' }] },
  { n: 'Cambio', en: ['cambio'], c: [{ k: 'titulo', n: 'Nombre del trabajo' }, { k: 'pre_num', n: 'N.º de presupuesto', media: 1 }, { k: 'cam_f', n: 'Fecha', t: 'fecha', media: 1 }, { k: 'cam_texto', n: 'Qué se cambia', t: 'area' }, { k: 'cam_imp', n: 'Precio, sin IVA', t: 'numero', media: 1 }, { k: 'cam_dias', n: 'Días que añade', t: 'numero', media: 1 }, { k: 'cam_pago', n: 'Cuándo se paga' }] },
  { n: 'Entrega', en: ['entrega'], c: [{ k: 'ent_url', n: 'Dirección web' }, { k: 'ent_f', n: 'Fecha de entrega', t: 'fecha', media: 1 }, { k: 'pre_num', n: 'N.º de presupuesto', media: 1 }, { k: 'ent_pendiente', n: 'Pendiente, si hay algo' }, { k: 'garantia', n: 'Días de garantía', t: 'numero', media: 1 }] },
  { n: 'Datos personales', en: ['datos'], c: [{ k: 'titulo', n: 'Nombre del trabajo' }, { k: 'dat_fin', n: 'Para qué accedes a los datos' }, { k: 'dat_quien', n: 'De quién son' }, { k: 'dat_tipos', n: 'Qué datos' }, { k: 'dat_sub', n: 'Otras empresas que intervienen', t: 'area', p: 'Una por línea, con lo que hace.' }] },
  { n: 'Fechas y pago', en: ['factura', 'solicitud'], c: [{ k: 'fac_fecha', n: 'Fecha del documento', t: 'fecha', media: 1 }, { k: 'fac_dias', n: 'Días para pagar', t: 'numero', media: 1, p: 'Nunca pasa del último día del mes.' }, { k: 'fac_pago', n: 'Cómo te pagan', o: PAGOS, media: 1 }, { k: 'fac_op', n: 'Fecha del cobro, si es otra', t: 'fecha', media: 1 }] },
  { n: 'Nota', en: ['solicitud'], c: [{ k: 'cob_nota', n: 'Qué hay pagado y qué queda', p: 'Sale debajo del total. Puedes dejarlo vacío.' }] },
  { n: 'Pago recibido', en: ['recibo'], c: [{ k: 'cob_f', n: 'Fecha del pago', t: 'fecha', media: 1 }, { k: 'cob_forma', n: 'Cómo te ha pagado', o: PAGOS.slice(0, 4), media: 1 }, { k: 'cob_texto', n: 'Fecha del pago, si no sabes el día', p: 'Por ejemplo: noviembre de 2026. La de arriba queda como fecha del recibo.' }, { k: 'fac_num', n: 'N.º de factura, si tiene' }, { k: 'cob_nota', n: 'Qué queda por pagar, si algo' }] },
  { n: 'Fechas', en: ['presupuesto'], c: [{ k: 'pre_fecha', n: 'Fecha', t: 'fecha', media: 1 }, { k: 'pre_dias', n: 'Vale durante (días)', t: 'numero', media: 1 }] },
  { n: 'Firma', en: CONTRATOS, c: [{ k: 'lugar', n: 'Ciudad', media: 1 }, { k: 'con_fecha', n: 'Fecha', t: 'fecha', media: 1 }] },
  { n: 'Condiciones', en: ['presupuesto', ...TRABAJO, 'politica', 'condiciones'], plegado: 1, c: [{ k: 'rondas', n: 'Rondas de cambios', t: 'numero', media: 1 }, { k: 'garantia', n: 'Días de garantía', t: 'numero', media: 1 }, { k: 'dias_respuesta', n: 'Días para responderte', t: 'numero', media: 1 }, { k: 'dias_conformidad', n: 'Días para dar el visto bueno', t: 'numero', media: 1 }, { k: 'hora', n: 'Precio por hora de los extras', t: 'numero', media: 1 }] },
];
/** Casillas que no salen en los apartados: los interruptores de arriba y lo que se copia de un documento a otro. */
const SUELTAS = ['iva_modo', 'iva_tipo', 'iva_motivo', 'iva_texto', 'ret', 'anexos', 'cli_trato', 'pre_num', 'cob_num', 'rec_num', 'sol_num', 'mes_imp', 'cam_imp'];

export const MIS_DATOS: Apartado[] = [
  { n: 'Lo que sale en tus documentos', en: [], c: [{ k: 'yo_nombre', n: 'Nombre y apellidos' }, { k: 'yo_marca', n: 'Marca', media: 1 }, { k: 'yo_nif', n: 'NIF', media: 1 }, { k: 'yo_domicilio', n: 'Dirección fiscal', p: 'La misma que tiene Hacienda.' }, { k: 'yo_email', n: 'Correo', t: 'correo', media: 1 }, { k: 'yo_tel', n: 'Teléfono', t: 'tel', media: 1 }, { k: 'yo_iban', n: 'Número de cuenta (IBAN)', p: 'Sale en las facturas que se pagan por transferencia.' }] },
  { n: 'Lo que se rellena solo al empezar', en: [], c: [{ k: 'alta', n: 'Alta en Hacienda', o: [['si', 'Sí, estoy de alta'], ['no', 'Todavía no']], p: 'Sin el alta no se pueden terminar facturas.' }, { k: 'def_ret', n: 'Retención de IRPF a empresas', o: [['15', '15 %, la general'], ['7', '7 %, al empezar la actividad'], ['0', 'Sin retención']], p: 'Confírmalo con tu gestoría.' }, { k: 'def_sello', n: 'Sello', o: [['si', 'Con sello'], ['no', 'Sin sello']], media: 1 }, { k: 'lugar', n: 'Ciudad de los contratos', media: 1 }, { k: 'fac_dias', n: 'Días para pagar', t: 'numero', media: 1 }, { k: 'pre_dias', n: 'Días que vale un presupuesto', t: 'numero', media: 1 }, { k: 'hora', n: 'Precio por hora de los extras', t: 'numero', media: 1 }, { k: 'rondas', n: 'Rondas de cambios', t: 'numero', media: 1 }, { k: 'garantia', n: 'Días de garantía', t: 'numero', media: 1 }] },
];

const claves = (a: Apartado[]) => a.flatMap((x) => x.c.map((y) => y.k)).filter((k) => k !== 'lineas');
export const CLIENTE: string[] = claves(APARTADOS.slice(0, 1));
export const AJUSTES: string[] = claves(MIS_DATOS);
export const CASILLAS: string[] = [...new Set([...claves(APARTADOS), ...SUELTAS, ...AJUSTES.filter((k) => k.startsWith('yo_'))])];

export const SUGERENCIAS: Record<string, [string, string]> = {
  web: ['Página web', 'Página de inicio, servicios, sobre ti y contacto\nVersión para móvil, tableta y ordenador\nBotón de WhatsApp con el mensaje ya escrito\nTítulos y descripciones para Google\nAlta en Google Search Console\nPublicación en tu dominio'],
  tienda: ['Tienda online', 'Catálogo con categorías y buscador\nFicha de cada producto\nCarrito y pedido\nAviso de cada pedido\nPáginas legales con los datos que nos des\nPublicación en tu dominio'],
  app: ['Aplicación a medida', 'Acceso con usuario y contraseña\nPanel para gestionar los datos\nFunciones acordadas, una por una\nVersión para móvil y ordenador\nPruebas y puesta en marcha'],
  ia: ['Asistente con inteligencia artificial', 'Preparación de las preguntas y respuestas de tu negocio\nAsistente en tu web\nAviso de que se habla con una inteligencia artificial\nPaso a una persona cuando no sabe responder\nPruebas y ajustes'],
  seo: ['Posicionamiento en Google y en asistentes de IA', 'Revisión de tu web y lista de mejoras por orden\nCorrección de lo que impide que aparezcas\nMejora de títulos y textos\nFicha de Google\nInforme con los datos medidos'],
  video: ['Vídeo', 'Guion\nMontaje con subtítulos\nMúsica con licencia\nVersión vertical y horizontal\nArchivo final listo para publicar'],
  directo: ['Canal en directo las 24 horas', 'Preparación del canal\nLista de vídeos que se repite\nEmisión desde un servidor\nAviso si se corta\nExplicación para cambiar los vídeos'],
};
