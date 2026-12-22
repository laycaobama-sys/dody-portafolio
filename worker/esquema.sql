CREATE TABLE IF NOT EXISTS eventos (
  dia TEXT NOT NULL,
  pagina TEXT NOT NULL,
  tipo TEXT NOT NULL,
  origen TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, pagina, tipo, origen)
) WITHOUT ROWID;
-- Contadores sueltos: país, aparato, hora, tiempo, lectura y robots. No se relacionan entre sí.
CREATE TABLE IF NOT EXISTS dims (
  dia TEXT NOT NULL,
  dim TEXT NOT NULL,
  valor TEXT NOT NULL,
  pagina TEXT NOT NULL DEFAULT '',
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, dim, valor, pagina)
) WITHOUT ROWID;
-- Opiniones de clientes. El correo sirve para comprobar quién escribe y nunca sale en la web.
CREATE TABLE IF NOT EXISTS resenas (
  id TEXT PRIMARY KEY,
  creada TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'publicada', 'rechazada')),
  idioma TEXT NOT NULL,
  nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
  nombre TEXT NOT NULL,
  negocio TEXT NOT NULL DEFAULT '',
  correo TEXT NOT NULL,
  texto TEXT NOT NULL,
  prueba TEXT,
  motivo TEXT,
  decidida TEXT,
  respuesta TEXT
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS resenas_estado ON resenas (estado, creada);
CREATE UNIQUE INDEX IF NOT EXISTS resenas_una ON resenas (correo, texto) WHERE correo <> '';
-- Una fila por día con lo que encontró la revisión automática.
CREATE TABLE IF NOT EXISTS revisiones (
  dia TEXT PRIMARY KEY,
  hora TEXT NOT NULL,
  ok INTEGER NOT NULL,
  detalle TEXT NOT NULL,
  avisado TEXT NOT NULL DEFAULT ''
) WITHOUT ROWID;
-- Intentos de entrar al panel con la clave corta. Solo el número de cada día, sin saber de quién.
CREATE TABLE IF NOT EXISTS intentos (
  dia TEXT PRIMARY KEY,
  n INTEGER NOT NULL
) WITHOUT ROWID;
-- Documentos del negocio: presupuestos, facturas, recibos y contratos. Solo se ven y se tocan desde el panel.
CREATE TABLE IF NOT EXISTS ajustes (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL,
  cambiado TEXT NOT NULL
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS clientes (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  nif TEXT NOT NULL DEFAULT '',
  datos TEXT NOT NULL,
  cambiado TEXT NOT NULL
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS documentos (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL,
  numero TEXT UNIQUE,
  estado TEXT NOT NULL DEFAULT 'borrador',
  cuando TEXT,
  origen TEXT,
  nombre TEXT NOT NULL DEFAULT '',
  titulo TEXT NOT NULL DEFAULT '',
  fecha TEXT NOT NULL DEFAULT '',
  vence TEXT NOT NULL DEFAULT '',
  importe INTEGER,
  sello INTEGER NOT NULL DEFAULT 0,
  marca TEXT NOT NULL DEFAULT '',
  borrado TEXT,
  datos TEXT NOT NULL,
  rev INTEGER NOT NULL DEFAULT 1,
  creado TEXT NOT NULL,
  cambiado TEXT NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS documentos_creado ON documentos (creado);
-- Último número usado de cada serie y año: F2026, P2026, R2026, C2026.
CREATE TABLE IF NOT EXISTS series (
  serie TEXT PRIMARY KEY,
  n INTEGER NOT NULL
) WITHOUT ROWID;
-- `sello`: el del estudio. `marca`: el segundo sello, con su fecha («pagado:2026-12-22»). `borrado`: cuándo fue a la papelera.
-- Una factura terminada no se cambia, ni siquiera por un fallo del programa. Se corrige con una rectificativa.
CREATE TRIGGER IF NOT EXISTS facturas_fijas BEFORE UPDATE OF tipo, numero, nombre, titulo, fecha, vence, importe, datos ON documentos
WHEN OLD.numero IS NOT NULL AND OLD.tipo IN ('factura', 'rectificativa')
BEGIN SELECT RAISE(ABORT, 'factura terminada'); END;
-- La única que se puede eliminar es la última de su serie, si está en la papelera, sin cobrar y sin nada que dependa de ella: así nunca queda un hueco.
CREATE TRIGGER IF NOT EXISTS facturas_se_quedan BEFORE DELETE ON documentos
WHEN OLD.numero IS NOT NULL AND OLD.tipo IN ('factura', 'rectificativa') AND NOT (
  OLD.borrado IS NOT NULL AND OLD.estado = 'hecho'
  AND EXISTS (SELECT 1 FROM series WHERE serie || '-' || printf('%03d', n) = OLD.numero)
  AND NOT EXISTS (SELECT 1 FROM documentos WHERE origen = OLD.id AND numero IS NOT NULL))
BEGIN SELECT RAISE(ABORT, 'factura terminada'); END;
-- Código de un solo uso para entrar con la clave corta desde un aparato nuevo. Se guarda su huella, no el código.
CREATE TABLE IF NOT EXISTS codigos (
  id TEXT PRIMARY KEY,
  huella TEXT NOT NULL,
  hasta INTEGER NOT NULL,
  fallos INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
-- Campañas de temporada (Black Friday, Navidad…). Esta es la copia que manda: se envía a cada aplicación al guardarla.
CREATE TABLE IF NOT EXISTS campanas (
  id TEXT PRIMARY KEY,
  plantilla TEXT NOT NULL,
  nombre TEXT NOT NULL,
  titular TEXT NOT NULL,
  empieza INTEGER NOT NULL,
  termina INTEGER NOT NULL,
  apps TEXT NOT NULL,
  encendida INTEGER NOT NULL DEFAULT 0,
  cambiada TEXT NOT NULL
) WITHOUT ROWID;
-- Qué se ha encendido, apagado o cambiado en las campañas, y qué documentos se han eliminado, y cuándo. No se borra.
CREATE TABLE IF NOT EXISTS registro (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cuando TEXT NOT NULL,
  que TEXT NOT NULL,
  detalle TEXT NOT NULL
);
