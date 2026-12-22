-- Se aplica una sola vez sobre una base que ya existía. Las nuevas nacen así con worker/esquema.sql.
ALTER TABLE documentos ADD COLUMN marca TEXT NOT NULL DEFAULT '';
ALTER TABLE documentos ADD COLUMN borrado TEXT;
UPDATE documentos SET marca = 'pagado' WHERE tipo = 'recibo' AND sello = 1;
DROP TRIGGER IF EXISTS facturas_se_quedan;
CREATE TRIGGER IF NOT EXISTS facturas_se_quedan BEFORE DELETE ON documentos
WHEN OLD.numero IS NOT NULL AND OLD.tipo IN ('factura', 'rectificativa') AND NOT (
  OLD.borrado IS NOT NULL AND OLD.estado = 'hecho'
  AND EXISTS (SELECT 1 FROM series WHERE serie || '-' || printf('%03d', n) = OLD.numero)
  AND NOT EXISTS (SELECT 1 FROM documentos WHERE origen = OLD.id AND numero IS NOT NULL))
BEGIN SELECT RAISE(ABORT, 'factura terminada'); END;
