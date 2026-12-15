/** Todo el texto de la página vive aquí. Cambia una frase, guarda y la web se actualiza. */
export interface Fn { id: string; icon: string; name: string; text: string; img: string; phone?: string; at?: number }
export interface Project {
  id: string; name: string; kind: string; text: string; url: string; host: string; accent: string; tint: string; note: string; ask: string; fns: Fn[]; video?: string; phone?: string;
}
export interface Service { id: string; name: string; text: string; list: string[]; note?: string }

export const PROJECTS: Project[] = [
  {
    id: 'growth', name: 'DNI Growth', kind: 'Marketing y posicionamiento para empresas', url: 'https://dnigrowth.com', host: 'dnigrowth.com', accent: '#B4F55A', tint: '#2C4A12',
    text: 'Revisa tu web entera, te dice qué corregir primero y te ayuda a captar clientes y a seguirlos hasta la venta.',
    note: 'Panel real. La auditoría es de dnigym.com y los contactos son de ejemplo.',
    ask: 'Hola Dody, he visto DNI Growth en tu web y me interesa para mi negocio.',
    phone: 'growth/movil-inicio',
    fns: [
      { id: 'auditoria', icon: 'gauge', name: 'Auditoría web', text: 'Analiza hasta 500 páginas y puntúa la salud técnica de la web.', img: 'growth/auditoria' },
      { id: 'mejoras', icon: 'list-ordered', name: 'Mejoras por prioridad', text: 'Cada fallo con su impacto, su esfuerzo y las páginas afectadas.', img: 'growth/mejoras' },
      { id: 'plan', icon: 'calendar-check', name: 'Plan de 30 días', text: 'Las correcciones repartidas por semanas, cada una con su estado.', img: 'growth/plan' },
      { id: 'landings', icon: 'layout-template', name: 'Páginas de captación', text: 'Con versiones, formulario propio y comparación A/B.', img: 'growth/landings' },
      { id: 'crm', icon: 'users', name: 'Contactos y ventas', text: 'Cada contacto con su origen, su importe y en qué punto está.', img: 'growth/crm' },
      { id: 'inicio', icon: 'layout-dashboard', name: 'Centro de control', text: 'El resumen de la marca, con la fuente de cada dato.', img: 'growth/inicio' },
    ],
  },
  {
    id: 'gym', name: 'DNI Gym', kind: 'Entrenamiento y nutrición', url: 'https://dnigym.com', host: 'dnigym.com', accent: '#FF8A3D', tint: '#4A1F08',
    text: 'Una app para entrenar con una rutina guiada, controlar lo que comes y ver cómo progresas semana a semana.',
    note: 'App real en modo demostración, con datos de ejemplo.',
    ask: 'Hola Dody, he visto DNI Gym en tu web y quiero algo así.',
    phone: 'gym/movil-inicio',
    fns: [
      { id: 'inicio', icon: 'house', name: 'Tu día', text: 'El entreno de hoy, las calorías, el agua y el peso de un vistazo.', img: 'gym/inicio', phone: 'gym/movil-inicio' },
      { id: 'entrenar', icon: 'dumbbell', name: 'Entreno guiado', text: 'Rutinas paso a paso o registro libre con pesos.', img: 'gym/entrenar', phone: 'gym/movil-entrenar' },
      { id: 'nutricion', icon: 'salad', name: 'Nutrición', text: 'Calorías, macros, agua y menú del día según el objetivo.', img: 'gym/nutricion', phone: 'gym/movil-nutricion' },
      { id: 'explorar', icon: 'compass', name: 'Entrenos por zona', text: 'En casa o en el gimnasio, según el nivel de cada persona.', img: 'gym/explorar' },
      { id: 'ejercicios', icon: 'person-standing', name: 'Ejercicios', text: '866 ejercicios con su técnica. Se eligen tocando el músculo.', img: 'gym/ejercicios' },
      { id: 'fuerza', icon: 'trophy', name: 'Fuerza y récords', text: 'Comparación mes a mes y mejores marcas de cada ejercicio.', img: 'gym/fuerza' },
    ],
  },
  {
    id: 'directos', name: 'DNI Directos', kind: 'Canales en directo las 24 horas', url: 'https://dnidirectos.com', host: 'dnidirectos.com', accent: '#FF7A5C', tint: '#2B1B52',
    text: 'Subes tus vídeos y el canal emite solo en YouTube, Twitch y otras plataformas, sin dejar tu ordenador encendido.',
    note: 'Grabación del panel real, con canales y cifras de ejemplo.',
    ask: 'Hola Dody, he visto DNI Directos en tu web y quiero un canal que emita 24 horas.',
    video: 'directos/panel.mp4', phone: 'directos/movil',
    fns: [
      { id: 'inicio', icon: 'radio', name: 'En marcha ahora', text: 'Qué está en directo, las horas emitidas y lo que viene después.', img: 'directos/inicio', at: 0 },
      { id: 'monitor', icon: 'monitor-play', name: 'Monitor', text: 'Ves y escuchas la misma señal que reciben tus canales.', img: 'directos/monitor', at: 3.6 },
      { id: 'programacion', icon: 'calendar-days', name: 'Programación', text: 'Un calendario para que los directos empiecen y terminen solos.', img: 'directos/programacion', at: 7.2 },
      { id: 'miniatura', icon: 'image', name: 'Miniaturas', text: 'Editor con plantillas que envía la miniatura a YouTube al guardar.', img: 'directos/miniatura', at: 10.8 },
      { id: 'historial', icon: 'history', name: 'Historial', text: 'Qué vídeo se emitió y a qué hora, para volver a verlo.', img: 'directos/historial', at: 14.4 },
      { id: 'audiencia', icon: 'chart-line', name: 'Audiencia', text: 'Espectadores en vivo, máximo del día y horas vistas.', img: 'directos/audiencia' },
    ],
  },
  {
    id: 'corredera', name: 'Corredera Gourmet', kind: 'Trabajo para cliente, Madrid', url: 'https://correderamadrid.com', host: 'correderamadrid.com', accent: '#E9B98F', tint: '#5B1620',
    text: 'La web y la tienda de un negocio de ibéricos, quesos y cafetería en Madrid. El cliente elige, arma su pedido y lo manda por WhatsApp.',
    note: 'Capturas de la web publicada en correderamadrid.com.',
    ask: 'Hola Dody, he visto la web de Corredera Gourmet y quiero una para mi negocio.',
    phone: 'corredera/movil-inicio',
    fns: [
      { id: 'inicio', icon: 'store', name: 'Portada', text: 'Lo que vende el negocio, dónde está y a qué hora abre.', img: 'corredera/inicio', phone: 'corredera/movil-inicio' },
      { id: 'tienda', icon: 'shopping-bag', name: 'Tienda con filtros', text: '117 productos por categorías, con buscador y orden.', img: 'corredera/tienda', phone: 'corredera/movil-tienda' },
      { id: 'producto', icon: 'tag', name: 'Ficha de producto', text: 'Precio por pieza y por kilo, con las opciones de corte.', img: 'corredera/producto' },
      { id: 'pedido', icon: 'whatsapp', name: 'Pedido por WhatsApp', text: 'El pedido llega escrito y ordenado al teléfono de la tienda.', img: 'corredera/pedido' },
      { id: 'carta', icon: 'coffee', name: 'Carta y café', text: 'La carta de la cafetería con sus horarios.', img: 'corredera/carta' },
      { id: 'jamones', icon: 'languages', name: 'Secciones y dos idiomas', text: 'Cada familia de productos con su página, en español e inglés.', img: 'corredera/jamones' },
    ],
  },
];

export const SERVICES: Service[] = [
  { id: 'web', name: 'Páginas web', text: 'Rápidas, claras y pensadas para que quien entra te escriba, te llame o te compre.', list: ['Diseño propio para tu marca', 'WhatsApp, reservas y formularios', 'Cuidada en el móvil, que es donde te ven'] },
  { id: 'software', name: 'Aplicaciones a medida', text: 'Tu propia app, tu panel de gestión o tu plataforma de suscripción, como las que acabas de ver.', list: ['Usuarios, planes y pagos', 'Panel para ti y para tu equipo', 'Funciona en ordenador y en móvil'] },
  { id: 'ia', name: 'Inteligencia artificial', text: 'Asistentes que atienden a tus clientes y automatismos que te quitan trabajo repetido.', list: ['Chat que responde con la información de tu negocio', 'Avisos, correos y tareas automáticas', 'Tú apruebas lo importante'] },
  { id: 'seo', name: 'Posicionamiento SEO, GEO y AEO', text: 'Optimizo tu web para que te encuentren en Google, en el mapa y en las respuestas de ChatGPT y otros asistentes.', list: ['Auditoría completa de tu web', 'Ficha de Google para negocios locales', 'Textos que responden a lo que la gente busca'], note: 'Nadie puede garantizarte el primer puesto. Sí puedo enseñarte qué falla y corregirlo.' },
  { id: 'video', name: 'Vídeo y redes', text: 'Vídeos cortos, anuncios y gráficos para que tu marca se vea y se recuerde.', list: ['Reels, TikTok y Shorts', 'Anuncios en vídeo', 'Miniaturas, carteles y animaciones'] },
  { id: 'streaming', name: 'Directos 24 horas', text: 'Tu canal emitiendo solo, con su programación, sus listas y sus miniaturas.', list: ['Puesta en marcha del canal', 'Varias plataformas a la vez', 'Aviso si algo se corta'] },
  { id: 'hosteleria', name: 'Hostelería y comercio', text: 'Carta digital, pedidos y reservas para bares, restaurantes y tiendas.', list: ['Carta con QR, fácil de actualizar', 'Pedidos y reservas por WhatsApp', 'Tienda online con tus productos'] },
];

export const STEPS = [
  { name: 'Me cuentas', text: 'Me dices qué necesitas y me pasas tu web, si ya tienes una. Te digo qué mejoraría primero.' },
  { name: 'Lo acordamos', text: 'Te paso por escrito qué voy a hacer, cuánto cuesta y cuándo lo tienes.' },
  { name: 'Lo construyo', text: 'Vas viendo el avance en un enlace y me dices qué cambiarías.' },
  { name: 'Lo publicamos', text: 'Queda funcionando en tu dominio y miramos juntos qué resultados da.' },
];

export const REASONS = ['Quiero una web nueva', 'Quiero mejorar mi web', 'Quiero una aplicación', 'Quiero posicionar mi web', 'Otra cosa'];
