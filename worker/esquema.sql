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
