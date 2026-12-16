BEGIN;

-- ==========================================
-- LUMEN UNICAH
-- ESTRUCTURA INICIAL DE LA BASE DE DATOS
-- ==========================================

-- Verificar la base de datos

DO $$
BEGIN
    IF current_database() <> 'lumen' THEN
        RAISE EXCEPTION 'Base de datos incorrecta';
    END IF;
END;
$$;

-- TABLA ROLES

CREATE TABLE roles (
    id_rol INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

-- TABLA USUARIOS

CREATE TABLE usuarios (
    id_usuario INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_rol INTEGER NOT NULL REFERENCES roles(id_rol),
    nombre VARCHAR(150) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    contrasena_hash TEXT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX usuarios_correo_unico
ON usuarios (LOWER(correo));

-- TABLA PERIODOS ACADEMICOS

CREATE TABLE periodos_academicos (
    id_periodo INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    fecha_inicio DATE,
    fecha_fin DATE,
    activo BOOLEAN NOT NULL DEFAULT FALSE,

    CHECK (fecha_fin >= fecha_inicio)
);

-- TABLA ACTIVIDADES

CREATE TABLE actividades (
    id_actividad INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_periodo INTEGER NOT NULL
        REFERENCES periodos_academicos(id_periodo),

    titulo VARCHAR(250) NOT NULL,
    descripcion TEXT,
    fecha DATE NOT NULL,
    hora VARCHAR(100) DEFAULT 'Por confirmar',
    lugar VARCHAR(250) DEFAULT 'Por confirmar',
    responsable VARCHAR(250) DEFAULT 'Por confirmar',
    categoria VARCHAR(100) NOT NULL,

    estado VARCHAR(20) NOT NULL DEFAULT 'programada',

    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        estado IN (
            'programada',
            'confirmada',
            'realizada',
            'cancelada'
        )
    )
);

CREATE INDEX actividades_fecha_idx
ON actividades (id_periodo, fecha);

-- TABLA ACTIVIDADES SEMANALES

CREATE TABLE actividades_semanales (
    id_actividad_semanal INTEGER
        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    id_periodo INTEGER NOT NULL
        REFERENCES periodos_academicos(id_periodo),

    titulo VARCHAR(250) NOT NULL,
    horario VARCHAR(250) NOT NULL,
    lugar VARCHAR(250) DEFAULT 'Por confirmar',
    responsable VARCHAR(250) DEFAULT 'Por confirmar',
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

-- ROL ADMINISTRATIVO INICIAL

INSERT INTO roles (nombre, descripcion)
VALUES (
    'administrador',
    'Administración general de LUMEN UNICAH'
);

COMMIT;