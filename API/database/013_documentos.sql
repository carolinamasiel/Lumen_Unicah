CREATE TABLE IF NOT EXISTS documentos (
    id_documento INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    clave VARCHAR(120) NOT NULL UNIQUE,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,

    nombre_archivo VARCHAR(255) NOT NULL,
    tipo_mime VARCHAR(150) NOT NULL,
    contenido BYTEA NOT NULL,

    activo BOOLEAN NOT NULL DEFAULT TRUE,

    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        tipo_mime IN (
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        )
    ),

    CHECK (OCTET_LENGTH(contenido) BETWEEN 1 AND 10485760)
);