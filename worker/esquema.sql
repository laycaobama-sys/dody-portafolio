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
