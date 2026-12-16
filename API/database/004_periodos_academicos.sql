BEGIN;

CREATE UNIQUE INDEX IF NOT EXISTS periodo_activo_unico
ON periodos_academicos (activo)
WHERE activo = TRUE;

COMMIT;