-- ============================================================
-- InventoryLab — Script completo DDL + DML
-- Motor: PostgreSQL 14+
-- Ejecutar completo sobre la base de datos: inventarylab
-- ============================================================

BEGIN;

-- ============================================================
-- 1. TABLAS BASE
-- ============================================================

CREATE TABLE IF NOT EXISTS usuario (
    id_usuario    SERIAL PRIMARY KEY,
    identificacion VARCHAR(30) NOT NULL UNIQUE,
    nombre_completo VARCHAR(150) NOT NULL,
    rol VARCHAR(50) NOT NULL CHECK (
        rol IN (
            'Administrador',
            'Encargado de Acopio',
            'Gestor de Inventarios',
            'Responsable de Almacen',
            'Instructor',
            'Autorizador',
            'Receptor'
        )
    ),
    area_o_ficha VARCHAR(100),
    estado_activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS ubicacion (
    id_ubicacion SERIAL PRIMARY KEY,
    codigo       VARCHAR(20)  NOT NULL UNIQUE,
    nombre       VARCHAR(100) NOT NULL,
    tipo         VARCHAR(30)  NOT NULL CHECK (tipo IN ('acopio', 'ambiente', 'taller'))
);

CREATE TABLE IF NOT EXISTS categoria (
    id_categoria  SERIAL PRIMARY KEY,
    nombre        VARCHAR(80) NOT NULL UNIQUE,
    es_consumible BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS elemento_inventario (
    id_elemento   SERIAL PRIMARY KEY,
    codigo_unico  VARCHAR(50)  NOT NULL UNIQUE,
    nombre        VARCHAR(150) NOT NULL,
    id_categoria  INT NOT NULL,
    unidad_medida VARCHAR(30)  NOT NULL,
    estado_actual VARCHAR(30)  NOT NULL DEFAULT 'Disponible' CHECK (
        estado_actual IN ('Disponible', 'Prestado', 'Dañado', 'Dado de baja', 'Agotado')
    ),
    CONSTRAINT fk_elemento_categoria
        FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS inventario_ubicacion (
    id_inventario_ubicacion SERIAL PRIMARY KEY,
    id_elemento             INT NOT NULL,
    id_ubicacion            INT NOT NULL,
    cantidad_disponible     NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (cantidad_disponible >= 0),
    cantidad_prestada       NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (cantidad_prestada >= 0),
    fecha_actualizacion     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_elemento_ubicacion UNIQUE (id_elemento, id_ubicacion),
    CONSTRAINT fk_inv_elemento
        FOREIGN KEY (id_elemento) REFERENCES elemento_inventario(id_elemento)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_inv_ubicacion
        FOREIGN KEY (id_ubicacion) REFERENCES ubicacion(id_ubicacion)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- ============================================================
-- 2. SOLICITUDES (antes de movimiento_trazabilidad)
-- ============================================================

CREATE TABLE IF NOT EXISTS solicitud_salida (
    id_solicitud      SERIAL PRIMARY KEY,
    ficha_formacion   VARCHAR(100) NOT NULL,
    finalidad         TEXT NOT NULL,
    fecha_solicitud   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado_solicitud  VARCHAR(20) NOT NULL DEFAULT 'Pendiente'
        CHECK (estado_solicitud IN ('Pendiente', 'Aprobada', 'Rechazada', 'Entregada')),
    id_usuario_solicita INT NOT NULL,
    id_usuario_autoriza INT,
    id_usuario_entrega  INT,
    id_usuario_receptor INT,
    fecha_autorizacion  TIMESTAMP,
    fecha_entrega       TIMESTAMP,
    observaciones       TEXT,
    CONSTRAINT fk_solicitud_solicita
        FOREIGN KEY (id_usuario_solicita) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_solicitud_autoriza
        FOREIGN KEY (id_usuario_autoriza) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_solicitud_entrega
        FOREIGN KEY (id_usuario_entrega)  REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_solicitud_receptor
        FOREIGN KEY (id_usuario_receptor) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS detalle_solicitud_salida (
    id_detalle          SERIAL PRIMARY KEY,
    id_solicitud        INT NOT NULL,
    id_elemento         INT NOT NULL,
    cantidad_solicitada NUMERIC(12,2) NOT NULL CHECK (cantidad_solicitada > 0),
    cantidad_entregada  NUMERIC(12,2) CHECK (cantidad_entregada IS NULL OR cantidad_entregada >= 0),
    CONSTRAINT fk_detalle_solicitud
        FOREIGN KEY (id_solicitud) REFERENCES solicitud_salida(id_solicitud)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_detalle_elemento
        FOREIGN KEY (id_elemento) REFERENCES elemento_inventario(id_elemento)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT uq_solicitud_elemento UNIQUE (id_solicitud, id_elemento)
);

-- ============================================================
-- 3. PRÉSTAMOS (antes de movimiento_trazabilidad)
-- ============================================================

CREATE TABLE IF NOT EXISTS prestamo (
    id_prestamo               SERIAL PRIMARY KEY,
    id_elemento               INT NOT NULL,
    id_ubicacion_origen       INT NOT NULL,
    cantidad                  NUMERIC(12,2) NOT NULL CHECK (cantidad > 0),
    fecha_entrega             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_devolucion_prevista TIMESTAMP NOT NULL,
    fecha_devolucion_real     TIMESTAMP,
    estado_prestamo           VARCHAR(20) NOT NULL DEFAULT 'Activo'
        CHECK (estado_prestamo IN ('Activo', 'Cerrado')),
    id_usuario_entrega        INT NOT NULL,
    id_usuario_receptor       INT NOT NULL,
    id_usuario_autoriza       INT NOT NULL,
    CONSTRAINT chk_fechas_prestamo
        CHECK (fecha_devolucion_prevista >= fecha_entrega),
    CONSTRAINT fk_prestamo_elemento
        FOREIGN KEY (id_elemento) REFERENCES elemento_inventario(id_elemento)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_prestamo_ubicacion
        FOREIGN KEY (id_ubicacion_origen) REFERENCES ubicacion(id_ubicacion)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_prestamo_entrega
        FOREIGN KEY (id_usuario_entrega) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_prestamo_receptor
        FOREIGN KEY (id_usuario_receptor) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_prestamo_autoriza
        FOREIGN KEY (id_usuario_autoriza) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- ============================================================
-- 4. MOVIMIENTOS (referencia prestamo y solicitud_salida)
-- ============================================================

CREATE TABLE IF NOT EXISTS movimiento_trazabilidad (
    id_movimiento      SERIAL PRIMARY KEY,
    tipo_movimiento    VARCHAR(30) NOT NULL CHECK (
        tipo_movimiento IN ('Ingreso', 'Salida por consumo', 'Prestamo', 'Devolucion', 'Traslado')
    ),
    id_elemento        INT NOT NULL,
    cantidad           NUMERIC(12,2) NOT NULL CHECK (cantidad > 0),
    fecha_hora         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_ubicacion_origen  INT,
    id_ubicacion_destino INT,
    id_usuario_registra  INT NOT NULL,
    id_usuario_autoriza  INT,
    id_usuario_receptor  INT,
    id_usuario_custodio  INT,
    id_prestamo          INT,
    id_solicitud         INT,
    procedencia          VARCHAR(200),
    ficha_formacion      VARCHAR(100),
    finalidad            TEXT,
    observaciones        TEXT,
    CONSTRAINT fk_mov_elemento
        FOREIGN KEY (id_elemento) REFERENCES elemento_inventario(id_elemento)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_mov_ubi_origen
        FOREIGN KEY (id_ubicacion_origen) REFERENCES ubicacion(id_ubicacion)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_mov_ubi_destino
        FOREIGN KEY (id_ubicacion_destino) REFERENCES ubicacion(id_ubicacion)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_mov_usr_registra
        FOREIGN KEY (id_usuario_registra) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_mov_usr_autoriza
        FOREIGN KEY (id_usuario_autoriza) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_mov_usr_receptor
        FOREIGN KEY (id_usuario_receptor) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_mov_custodio
        FOREIGN KEY (id_usuario_custodio) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_mov_prestamo
        FOREIGN KEY (id_prestamo) REFERENCES prestamo(id_prestamo)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_mov_solicitud
        FOREIGN KEY (id_solicitud) REFERENCES solicitud_salida(id_solicitud)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- ============================================================
-- 5. NOVEDADES / INCIDENCIAS
-- ============================================================

CREATE TABLE IF NOT EXISTS novedad_incidencia (
    id_novedad         SERIAL PRIMARY KEY,
    id_movimiento      INT NOT NULL,
    id_prestamo        INT,
    id_elemento        INT NOT NULL,
    estado_fisico      VARCHAR(50) NOT NULL,
    descripcion        TEXT NOT NULL,
    fecha_registro     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_usuario_reporta INT NOT NULL,
    tipo_novedad       VARCHAR(30) DEFAULT 'Daño'
        CHECK (tipo_novedad IN ('Daño', 'Pérdida', 'Observación')),
    observaciones      TEXT,
    CONSTRAINT fk_nov_movimiento
        FOREIGN KEY (id_movimiento) REFERENCES movimiento_trazabilidad(id_movimiento)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_nov_prestamo
        FOREIGN KEY (id_prestamo) REFERENCES prestamo(id_prestamo)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_nov_elemento
        FOREIGN KEY (id_elemento) REFERENCES elemento_inventario(id_elemento)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_nov_usuario
        FOREIGN KEY (id_usuario_reporta) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- ============================================================
-- 6. AUDITORÍA
-- ============================================================

CREATE TABLE IF NOT EXISTS auditoria (
    id_auditoria   BIGSERIAL PRIMARY KEY,
    id_usuario     INT NOT NULL,
    fecha_hora     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    accion         VARCHAR(100) NOT NULL,
    tabla_afectada VARCHAR(100) NOT NULL,
    id_registro    BIGINT,
    descripcion    TEXT,
    CONSTRAINT fk_auditoria_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- ============================================================
-- 7. ÍNDICES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_elemento_nombre    ON elemento_inventario(nombre);
CREATE INDEX IF NOT EXISTS idx_elemento_categoria ON elemento_inventario(id_categoria);
CREATE INDEX IF NOT EXISTS idx_inv_ubicacion      ON inventario_ubicacion(id_ubicacion);
CREATE INDEX IF NOT EXISTS idx_mov_elemento_fecha ON movimiento_trazabilidad(id_elemento, fecha_hora DESC);
CREATE INDEX IF NOT EXISTS idx_mov_fecha          ON movimiento_trazabilidad(fecha_hora DESC);
CREATE INDEX IF NOT EXISTS idx_mov_tipo           ON movimiento_trazabilidad(tipo_movimiento);
CREATE INDEX IF NOT EXISTS idx_mov_origen         ON movimiento_trazabilidad(id_ubicacion_origen);
CREATE INDEX IF NOT EXISTS idx_mov_destino        ON movimiento_trazabilidad(id_ubicacion_destino);
CREATE INDEX IF NOT EXISTS idx_prestamo_estado    ON prestamo(estado_prestamo);
CREATE INDEX IF NOT EXISTS idx_prestamo_receptor  ON prestamo(id_usuario_receptor);
CREATE INDEX IF NOT EXISTS idx_solicitud_estado   ON solicitud_salida(estado_solicitud);
CREATE INDEX IF NOT EXISTS idx_auditoria_fecha    ON auditoria(fecha_hora DESC);

COMMIT;

-- ============================================================
-- DATOS SEMILLA
-- ============================================================

BEGIN;

-- 1. UBICACIONES
INSERT INTO ubicacion (id_ubicacion, codigo, nombre, tipo) VALUES
    (1, 'ACOPIO-01',  'Centro de Acopio', 'acopio'),
    (2, 'AMB-608',    'Ambiente 608',     'ambiente'),
    (3, 'AMB-609',    'Ambiente 609',     'ambiente'),
    (4, 'TALLER-RED', 'Taller de Redes',  'taller')
ON CONFLICT (id_ubicacion) DO NOTHING;

-- 2. CATEGORÍAS
INSERT INTO categoria (id_categoria, nombre, es_consumible) VALUES
    (1, 'Material de consumo', TRUE),
    (2, 'Herramienta',         FALSE),
    (3, 'Kit',                 FALSE),
    (4, 'Equipo',              FALSE)
ON CONFLICT (id_categoria) DO NOTHING;

-- 3. USUARIOS
INSERT INTO usuario (id_usuario, identificacion, nombre_completo, rol, area_o_ficha) VALUES
    (1, '1001001001', 'Carlos Ramirez',   'Administrador',       'Administracion'),
    (2, '1001001002', 'Laura Martinez',   'Encargado de Acopio', 'Acopio'),
    (3, '1001001003', 'Andres Gonzalez',  'Instructor',          'Ficha 2874510'),
    (4, '1001001004', 'Diana Torres',     'Autorizador',         'Coordinacion'),
    (5, '1001001005', 'Miguel Rodriguez', 'Receptor',            'Ficha 2874510'),
    (6, '1001001006', 'Sofia Herrera',    'Gestor de Inventarios','Inventarios')
ON CONFLICT (id_usuario) DO NOTHING;

-- 4. ELEMENTOS
INSERT INTO elemento_inventario (id_elemento, codigo_unico, nombre, id_categoria, unidad_medida, estado_actual) VALUES
    (1, 'MAT-001', 'Cable UTP categoria 6',          1, 'Metro',  'Disponible'),
    (2, 'HER-001', 'Destornillador de precision',    2, 'Unidad', 'Dañado'),
    (3, 'KIT-001', 'Kit de herramientas de redes',   3, 'Kit',    'Disponible'),
    (4, 'EQ-001',  'Computador portatil',            4, 'Unidad', 'Disponible')
ON CONFLICT (id_elemento) DO NOTHING;

-- 5. INVENTARIO POR UBICACIÓN
INSERT INTO inventario_ubicacion (id_inventario_ubicacion, id_elemento, id_ubicacion, cantidad_disponible, cantidad_prestada) VALUES
    (1, 1, 1, 90, 0),
    (2, 2, 1,  4, 0),
    (3, 3, 2,  9, 1),
    (4, 4, 3,  3, 2)
ON CONFLICT (id_inventario_ubicacion) DO NOTHING;

-- 6. SOLICITUDES DE SALIDA
INSERT INTO solicitud_salida
    (id_solicitud, ficha_formacion, finalidad, fecha_solicitud, estado_solicitud,
     id_usuario_solicita, id_usuario_autoriza, id_usuario_entrega, id_usuario_receptor,
     fecha_autorizacion, fecha_entrega, observaciones)
VALUES
    (1, '2874510',       'Practicas de instalacion de redes',
     CURRENT_TIMESTAMP - INTERVAL '5 days', 'Entregada',
     3, 4, 2, 5,
     CURRENT_TIMESTAMP - INTERVAL '4 days',
     CURRENT_TIMESTAMP - INTERVAL '4 days',
     'Solicitud aprobada para actividades de formacion'),

    (2, 'ADSO-2873712',  'Materiales para practicas de programacion',
     CURRENT_TIMESTAMP - INTERVAL '5 days', 'Entregada',
     3, 4, 2, 5,
     CURRENT_TIMESTAMP - INTERVAL '4 days',
     CURRENT_TIMESTAMP - INTERVAL '4 days',
     'Materiales entregados completos'),

    (3, 'ADSO-2873712',  'Materiales para actividad de formacion',
     CURRENT_TIMESTAMP - INTERVAL '2 days', 'Aprobada',
     3, 4, NULL, NULL,
     CURRENT_TIMESTAMP - INTERVAL '1 day',
     NULL, 'Solicitud aprobada pendiente de entrega'),

    (4, 'REDES-2873713', 'Elementos para practica de redes',
     CURRENT_TIMESTAMP - INTERVAL '1 day',  'Pendiente',
     3, NULL, NULL, NULL,
     NULL, NULL, 'Pendiente de revision del autorizador'),

    (5, 'REDES-2873713', 'Material para mantenimiento de equipos',
     CURRENT_TIMESTAMP - INTERVAL '3 days', 'Rechazada',
     3, 4, NULL, NULL,
     CURRENT_TIMESTAMP - INTERVAL '2 days',
     NULL, 'Solicitud rechazada por falta de disponibilidad')
ON CONFLICT (id_solicitud) DO NOTHING;

-- 7. DETALLE DE SOLICITUDES
INSERT INTO detalle_solicitud_salida (id_detalle, id_solicitud, id_elemento, cantidad_solicitada, cantidad_entregada) VALUES
    (1, 1, 1, 10, 10),
    (2, 1, 3,  2,  2),
    (3, 2, 4,  1,  1),
    (4, 3, 1, 15,  0),
    (5, 3, 3,  2,  0),
    (6, 4, 1,  5,  0),
    (7, 4, 4,  1,  0),
    (8, 5, 3,  1,  0),
    (9, 5, 4,  1,  0)
ON CONFLICT (id_detalle) DO NOTHING;

-- 8. PRÉSTAMOS
INSERT INTO prestamo
    (id_prestamo, id_elemento, id_ubicacion_origen, cantidad,
     fecha_entrega, fecha_devolucion_prevista, fecha_devolucion_real,
     estado_prestamo, id_usuario_entrega, id_usuario_receptor, id_usuario_autoriza)
VALUES
    (1, 2, 1, 1,
     CURRENT_TIMESTAMP - INTERVAL '3 days',
     CURRENT_TIMESTAMP - INTERVAL '1 day',
     CURRENT_TIMESTAMP - INTERVAL '1 day',
     'Cerrado', 2, 5, 4),

    (2, 3, 2, 1,
     CURRENT_TIMESTAMP - INTERVAL '1 day',
     CURRENT_TIMESTAMP + INTERVAL '5 days',
     NULL,
     'Activo', 2, 5, 4),

    (3, 4, 3, 2,
     CURRENT_TIMESTAMP - INTERVAL '3 days',
     CURRENT_TIMESTAMP + INTERVAL '4 days',
     NULL,
     'Activo', 2, 5, 4),

    (4, 3, 2, 1,
     CURRENT_TIMESTAMP - INTERVAL '10 days',
     CURRENT_TIMESTAMP - INTERVAL '5 days',
     CURRENT_TIMESTAMP - INTERVAL '5 days',
     'Cerrado', 2, 5, 4),

    (5, 4, 3, 1,
     CURRENT_TIMESTAMP - INTERVAL '7 days',
     CURRENT_TIMESTAMP - INTERVAL '2 days',
     CURRENT_TIMESTAMP - INTERVAL '2 days',
     'Cerrado', 2, 5, 4)
ON CONFLICT (id_prestamo) DO NOTHING;

-- 9. MOVIMIENTOS DE TRAZABILIDAD
INSERT INTO movimiento_trazabilidad
    (id_movimiento, tipo_movimiento, id_elemento, cantidad,
     id_ubicacion_origen, id_ubicacion_destino,
     id_usuario_registra, id_usuario_autoriza, id_usuario_receptor,
     observaciones, procedencia, ficha_formacion, finalidad,
     id_usuario_custodio, id_prestamo, id_solicitud)
VALUES
    (1,  'Ingreso',           1, 100, NULL, 1, 2, NULL, NULL,
     'Ingreso inicial de cable UTP',         'Compra de materiales', NULL, NULL, NULL, NULL, NULL),

    (2,  'Ingreso',           2,   5, NULL, 1, 2, NULL, NULL,
     'Ingreso de herramientas',              'Donacion institucional', NULL, NULL, NULL, NULL, NULL),

    (3,  'Salida por consumo',1,  10,    1, NULL, 2, 4, 5,
     'Entrega de cable para practicas',      NULL, '2874510', 'Instalacion de redes', NULL, NULL, 1),

    (4,  'Prestamo',          2,   1,    1, NULL, 2, 4, 5,
     'Prestamo de destornillador',           NULL, NULL, NULL, NULL, 1, NULL),

    (5,  'Devolucion',        2,   1, NULL,    1, 2, NULL, 5,
     'Devolucion del destornillador con novedad', NULL, NULL, NULL, NULL, 1, NULL),

    (6,  'Prestamo',          3,   1,    2, NULL, 2, 4, 5,
     'Prestamo activo de kit de redes',      NULL, NULL, NULL, NULL, 2, NULL),

    (7,  'Prestamo',          4,   2,    3, NULL, 2, 4, 5,
     'Prestamo activo de computadores',      NULL, NULL, NULL, NULL, 3, NULL),

    (8,  'Prestamo',          3,   1,    2, NULL, 2, 4, 5,
     'Prestamo cerrado de kit de redes',     NULL, NULL, NULL, NULL, 4, NULL),

    (9,  'Devolucion',        3,   1, NULL,    2, 2, NULL, 5,
     'Devolucion de kit de redes',           NULL, NULL, NULL, NULL, 4, NULL),

    (10, 'Prestamo',          4,   1,    3, NULL, 2, 4, 5,
     'Prestamo cerrado de computador',       NULL, NULL, NULL, NULL, 5, NULL),

    (11, 'Devolucion',        4,   1, NULL,    3, 2, NULL, 5,
     'Devolucion de computador',             NULL, NULL, NULL, NULL, 5, NULL)
ON CONFLICT (id_movimiento) DO NOTHING;

-- 10. NOVEDADES / INCIDENCIAS
INSERT INTO novedad_incidencia
    (id_novedad, id_movimiento, id_prestamo, id_elemento,
     estado_fisico, descripcion, id_usuario_reporta, tipo_novedad, observaciones)
VALUES
    (1, 5, 1, 2,
     'Dañado',
     'El destornillador fue devuelto con deterioro.',
     2, 'Daño',
     'Requiere revision antes de volver a utilizarse.')
ON CONFLICT (id_novedad) DO NOTHING;

-- 11. AUDITORÍA
INSERT INTO auditoria (id_auditoria, id_usuario, accion, tabla_afectada, id_registro, descripcion) VALUES
    (1,  2, 'Registrar ingreso',      'movimiento_trazabilidad', 1,  'Ingreso inicial de materiales al centro de acopio'),
    (2,  3, 'Solicitar materiales',   'solicitud_salida',        1,  'Solicitud de materiales para formacion'),
    (3,  2, 'Registrar salida',       'movimiento_trazabilidad', 3,  'Entrega de materiales consumibles'),
    (4,  2, 'Registrar prestamo',     'prestamo',                1,  'Prestamo de herramienta al instructor'),
    (5,  2, 'Registrar devolucion',   'prestamo',                1,  'Devolucion registrada con novedad de daño'),
    (6,  2, 'Registrar prestamo',     'prestamo',                2,  'Prestamo activo de kit de redes'),
    (7,  2, 'Registrar prestamo',     'prestamo',                3,  'Prestamo activo de computadores'),
    (8,  2, 'Registrar prestamo',     'prestamo',                4,  'Prestamo cerrado de kit de redes'),
    (9,  2, 'Registrar devolucion',   'prestamo',                4,  'Devolucion de kit de redes'),
    (10, 2, 'Registrar prestamo',     'prestamo',                5,  'Prestamo cerrado de computador'),
    (11, 2, 'Registrar devolucion',   'prestamo',                5,  'Devolucion de computador')
ON CONFLICT (id_auditoria) DO NOTHING;

-- 12. RESETEAR SECUENCIAS AL VALOR MÁXIMO INSERTADO
SELECT SETVAL('ubicacion_id_ubicacion_seq',                        (SELECT MAX(id_ubicacion)                FROM ubicacion));
SELECT SETVAL('categoria_id_categoria_seq',                        (SELECT MAX(id_categoria)                FROM categoria));
SELECT SETVAL('usuario_id_usuario_seq',                            (SELECT MAX(id_usuario)                  FROM usuario));
SELECT SETVAL('elemento_inventario_id_elemento_seq',               (SELECT MAX(id_elemento)                 FROM elemento_inventario));
SELECT SETVAL('inventario_ubicacion_id_inventario_ubicacion_seq',  (SELECT MAX(id_inventario_ubicacion)     FROM inventario_ubicacion));
SELECT SETVAL('solicitud_salida_id_solicitud_seq',                 (SELECT MAX(id_solicitud)                FROM solicitud_salida));
SELECT SETVAL('detalle_solicitud_salida_id_detalle_seq',           (SELECT MAX(id_detalle)                  FROM detalle_solicitud_salida));
SELECT SETVAL('prestamo_id_prestamo_seq',                          (SELECT MAX(id_prestamo)                 FROM prestamo));
SELECT SETVAL('movimiento_trazabilidad_id_movimiento_seq',         (SELECT MAX(id_movimiento)               FROM movimiento_trazabilidad));
SELECT SETVAL('novedad_incidencia_id_novedad_seq',                 (SELECT MAX(id_novedad)                  FROM novedad_incidencia));
SELECT SETVAL('auditoria_id_auditoria_seq',                        (SELECT MAX(id_auditoria)                FROM auditoria));

COMMIT;

-- ============================================================
-- FUNCIONES PL/pgSQL
-- ============================================================

BEGIN;

-- Registrar elemento con ubicación y cantidad inicial
CREATE OR REPLACE FUNCTION registrar_elemento(
    p_codigo_unico   VARCHAR,
    p_nombre         VARCHAR,
    p_id_categoria   INT,
    p_unidad_medida  VARCHAR,
    p_estado_inicial VARCHAR,
    p_id_ubicacion   INT,
    p_cantidad_inicial NUMERIC,
    p_id_usuario     INT
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
    v_id_elemento  INT;
    v_id_movimiento INT;
BEGIN
    IF BTRIM(COALESCE(p_codigo_unico,'')) = '' OR BTRIM(COALESCE(p_nombre,'')) = ''
       OR BTRIM(COALESCE(p_unidad_medida,'')) = '' THEN
        RAISE EXCEPTION 'Código, nombre y unidad de medida son obligatorios.';
    END IF;
    IF COALESCE(p_cantidad_inicial, -1) < 0 THEN
        RAISE EXCEPTION 'La cantidad inicial no puede ser negativa.';
    END IF;
    IF p_estado_inicial NOT IN ('Disponible','Prestado','Dañado','Dado de baja','Agotado') THEN
        RAISE EXCEPTION 'Estado inicial no válido.';
    END IF;
    IF EXISTS (SELECT 1 FROM elemento_inventario WHERE codigo_unico = p_codigo_unico) THEN
        RAISE EXCEPTION 'Ya existe un elemento con ese código único.';
    END IF;

    INSERT INTO elemento_inventario (codigo_unico, nombre, id_categoria, unidad_medida, estado_actual)
    VALUES (p_codigo_unico, p_nombre, p_id_categoria, p_unidad_medida, p_estado_inicial)
    RETURNING id_elemento INTO v_id_elemento;

    INSERT INTO inventario_ubicacion (id_elemento, id_ubicacion, cantidad_disponible, cantidad_prestada)
    VALUES (v_id_elemento, p_id_ubicacion, p_cantidad_inicial, 0);

    IF p_cantidad_inicial > 0 THEN
        INSERT INTO movimiento_trazabilidad
            (tipo_movimiento, id_elemento, cantidad, id_ubicacion_destino,
             id_usuario_registra, procedencia, observaciones)
        VALUES ('Ingreso', v_id_elemento, p_cantidad_inicial, p_id_ubicacion,
                p_id_usuario, 'Registro inicial', 'Existencia inicial del elemento')
        RETURNING id_movimiento INTO v_id_movimiento;
    END IF;

    INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, descripcion)
    VALUES (p_id_usuario, 'Registrar elemento', 'elemento_inventario',
            v_id_elemento, 'Registro inicial del elemento ' || p_codigo_unico);

    RETURN v_id_elemento;
END;
$$;

-- Registrar ingreso
CREATE OR REPLACE FUNCTION registrar_ingreso(
    p_id_elemento   INT,
    p_id_ubicacion  INT,
    p_cantidad      NUMERIC,
    p_id_usuario    INT,
    p_procedencia   VARCHAR,
    p_observaciones TEXT DEFAULT NULL
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE v_id_movimiento INT;
BEGIN
    IF COALESCE(p_cantidad, 0) <= 0 THEN
        RAISE EXCEPTION 'La cantidad del ingreso debe ser mayor que cero.';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM elemento_inventario WHERE id_elemento = p_id_elemento) THEN
        RAISE EXCEPTION 'El elemento indicado no existe.';
    END IF;

    INSERT INTO inventario_ubicacion (id_elemento, id_ubicacion, cantidad_disponible, cantidad_prestada)
    VALUES (p_id_elemento, p_id_ubicacion, p_cantidad, 0)
    ON CONFLICT (id_elemento, id_ubicacion)
    DO UPDATE SET cantidad_disponible = inventario_ubicacion.cantidad_disponible + EXCLUDED.cantidad_disponible,
                  fecha_actualizacion = CURRENT_TIMESTAMP;

    INSERT INTO movimiento_trazabilidad
        (tipo_movimiento, id_elemento, cantidad, id_ubicacion_destino,
         id_usuario_registra, procedencia, observaciones)
    VALUES ('Ingreso', p_id_elemento, p_cantidad, p_id_ubicacion,
            p_id_usuario, p_procedencia, p_observaciones)
    RETURNING id_movimiento INTO v_id_movimiento;

    INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, descripcion)
    VALUES (p_id_usuario, 'Registrar ingreso', 'movimiento_trazabilidad',
            v_id_movimiento, 'Ingreso de ' || p_cantidad || ' unidades. Procedencia: ' || COALESCE(p_procedencia,'No especificada'));

    RETURN v_id_movimiento;
END;
$$;

-- Registrar préstamo
CREATE OR REPLACE FUNCTION registrar_prestamo(
    p_id_elemento              INT,
    p_id_ubicacion             INT,
    p_cantidad                 NUMERIC,
    p_fecha_devolucion_prevista TIMESTAMP,
    p_id_usuario_entrega       INT,
    p_id_usuario_receptor      INT,
    p_id_usuario_autoriza      INT
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
    v_disponible    NUMERIC;
    v_estado        VARCHAR(30);
    v_id_prestamo   INT;
    v_id_movimiento INT;
BEGIN
    IF COALESCE(p_cantidad, 0) <= 0 THEN
        RAISE EXCEPTION 'La cantidad del préstamo debe ser mayor que cero.';
    END IF;
    IF p_id_usuario_entrega IS NULL OR p_id_usuario_receptor IS NULL OR p_id_usuario_autoriza IS NULL THEN
        RAISE EXCEPTION 'Debe registrar entregador, receptor y autorizador.';
    END IF;
    IF p_fecha_devolucion_prevista < CURRENT_TIMESTAMP THEN
        RAISE EXCEPTION 'La fecha prevista de devolución no puede ser anterior a la entrega.';
    END IF;

    SELECT estado_actual INTO v_estado FROM elemento_inventario
    WHERE id_elemento = p_id_elemento FOR UPDATE;

    IF NOT FOUND THEN RAISE EXCEPTION 'El elemento no existe.'; END IF;
    IF v_estado IN ('Prestado','Dañado','Dado de baja','Agotado') THEN
        RAISE EXCEPTION 'El elemento no está habilitado para préstamo.';
    END IF;

    SELECT cantidad_disponible INTO v_disponible FROM inventario_ubicacion
    WHERE id_elemento = p_id_elemento AND id_ubicacion = p_id_ubicacion FOR UPDATE;

    IF COALESCE(v_disponible, 0) < p_cantidad THEN
        RAISE EXCEPTION 'No hay cantidad suficiente disponible en esa ubicación.';
    END IF;

    INSERT INTO prestamo (id_elemento, id_ubicacion_origen, cantidad,
        fecha_devolucion_prevista, id_usuario_entrega, id_usuario_receptor, id_usuario_autoriza)
    VALUES (p_id_elemento, p_id_ubicacion, p_cantidad, p_fecha_devolucion_prevista,
            p_id_usuario_entrega, p_id_usuario_receptor, p_id_usuario_autoriza)
    RETURNING id_prestamo INTO v_id_prestamo;

    UPDATE inventario_ubicacion
    SET cantidad_disponible = cantidad_disponible - p_cantidad,
        cantidad_prestada   = cantidad_prestada   + p_cantidad,
        fecha_actualizacion = CURRENT_TIMESTAMP
    WHERE id_elemento = p_id_elemento AND id_ubicacion = p_id_ubicacion;

    UPDATE elemento_inventario
    SET estado_actual = CASE
        WHEN (SELECT COALESCE(SUM(cantidad_disponible),0) FROM inventario_ubicacion
              WHERE id_elemento = p_id_elemento) = 0 THEN 'Prestado'
        ELSE estado_actual END
    WHERE id_elemento = p_id_elemento;

    INSERT INTO movimiento_trazabilidad
        (tipo_movimiento, id_elemento, cantidad, id_ubicacion_origen,
         id_usuario_registra, id_usuario_autoriza, id_usuario_receptor,
         id_prestamo, observaciones)
    VALUES ('Prestamo', p_id_elemento, p_cantidad, p_id_ubicacion,
            p_id_usuario_entrega, p_id_usuario_autoriza, p_id_usuario_receptor,
            v_id_prestamo, 'Préstamo registrado')
    RETURNING id_movimiento INTO v_id_movimiento;

    INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, descripcion)
    VALUES (p_id_usuario_entrega, 'Registrar préstamo', 'prestamo',
            v_id_prestamo, 'Préstamo asociado al movimiento ' || v_id_movimiento);

    RETURN v_id_prestamo;
END;
$$;

-- Registrar devolución
CREATE OR REPLACE FUNCTION registrar_devolucion(
    p_id_prestamo         INT,
    p_estado_fisico       VARCHAR,
    p_id_usuario_registra INT,
    p_observaciones       TEXT DEFAULT NULL
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
    v_prestamo      prestamo%ROWTYPE;
    v_id_movimiento INT;
BEGIN
    IF p_estado_fisico NOT IN ('Disponible','Dañado','Dado de baja') THEN
        RAISE EXCEPTION 'El estado físico debe ser Disponible, Dañado o Dado de baja.';
    END IF;

    SELECT * INTO v_prestamo FROM prestamo WHERE id_prestamo = p_id_prestamo FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'El préstamo indicado no existe.'; END IF;
    IF v_prestamo.estado_prestamo <> 'Activo' THEN
        RAISE EXCEPTION 'El préstamo ya fue cerrado.';
    END IF;

    UPDATE inventario_ubicacion
    SET cantidad_prestada   = cantidad_prestada - v_prestamo.cantidad,
        cantidad_disponible = cantidad_disponible +
            CASE WHEN p_estado_fisico = 'Disponible' THEN v_prestamo.cantidad ELSE 0 END,
        fecha_actualizacion = CURRENT_TIMESTAMP
    WHERE id_elemento = v_prestamo.id_elemento
      AND id_ubicacion = v_prestamo.id_ubicacion_origen
      AND cantidad_prestada >= v_prestamo.cantidad;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No se pudo actualizar el saldo prestado.';
    END IF;

    UPDATE prestamo SET fecha_devolucion_real = CURRENT_TIMESTAMP, estado_prestamo = 'Cerrado'
    WHERE id_prestamo = p_id_prestamo;

    UPDATE elemento_inventario
    SET estado_actual = CASE
        WHEN p_estado_fisico IN ('Dañado','Dado de baja') THEN p_estado_fisico
        WHEN (SELECT COALESCE(SUM(cantidad_disponible),0) FROM inventario_ubicacion
              WHERE id_elemento = v_prestamo.id_elemento) > 0 THEN 'Disponible'
        ELSE 'Prestado' END
    WHERE id_elemento = v_prestamo.id_elemento;

    INSERT INTO movimiento_trazabilidad
        (tipo_movimiento, id_elemento, cantidad, id_ubicacion_destino,
         id_usuario_registra, id_usuario_receptor, id_prestamo, observaciones)
    VALUES ('Devolucion', v_prestamo.id_elemento, v_prestamo.cantidad,
            v_prestamo.id_ubicacion_origen, p_id_usuario_registra,
            v_prestamo.id_usuario_receptor, p_id_prestamo, p_observaciones)
    RETURNING id_movimiento INTO v_id_movimiento;

    IF p_estado_fisico IN ('Dañado','Dado de baja') THEN
        INSERT INTO novedad_incidencia
            (id_movimiento, id_prestamo, id_elemento, estado_fisico,
             descripcion, id_usuario_reporta, tipo_novedad, observaciones)
        VALUES (v_id_movimiento, p_id_prestamo, v_prestamo.id_elemento,
                p_estado_fisico,
                COALESCE(p_observaciones,'Novedad identificada durante la devolución.'),
                p_id_usuario_registra,
                CASE WHEN p_estado_fisico = 'Dañado' THEN 'Daño' ELSE 'Pérdida' END,
                p_observaciones);
    END IF;

    INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, descripcion)
    VALUES (p_id_usuario_registra, 'Registrar devolución', 'prestamo',
            p_id_prestamo, 'Devolución registrada con estado: ' || p_estado_fisico);

    RETURN v_id_movimiento;
END;
$$;

-- Registrar salida de consumo
CREATE OR REPLACE FUNCTION registrar_salida_consumo(
    p_id_elemento          INT,
    p_id_ubicacion         INT,
    p_cantidad             NUMERIC,
    p_id_usuario_registra  INT,
    p_id_usuario_autoriza  INT,
    p_id_usuario_receptor  INT,
    p_ficha                VARCHAR,
    p_finalidad            TEXT,
    p_id_solicitud         INT
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
    v_id_movimiento       INT;
    v_consumible          BOOLEAN;
    v_disponible          NUMERIC;
    v_estado_solicitud    VARCHAR(20);
    v_cantidad_solicitada NUMERIC;
BEGIN
    IF COALESCE(p_cantidad,0) <= 0 THEN RAISE EXCEPTION 'La cantidad debe ser mayor que cero.'; END IF;
    IF p_id_usuario_autoriza IS NULL THEN RAISE EXCEPTION 'Toda salida debe contar con autorización.'; END IF;
    IF BTRIM(COALESCE(p_ficha,'')) = '' OR BTRIM(COALESCE(p_finalidad,'')) = '' THEN
        RAISE EXCEPTION 'La ficha y la finalidad son obligatorias.';
    END IF;

    SELECT c.es_consumible INTO v_consumible
    FROM elemento_inventario e JOIN categoria c ON c.id_categoria = e.id_categoria
    WHERE e.id_elemento = p_id_elemento;

    IF v_consumible IS DISTINCT FROM TRUE THEN
        RAISE EXCEPTION 'La salida por consumo solo aplica a materiales consumibles.';
    END IF;

    SELECT estado_solicitud INTO v_estado_solicitud FROM solicitud_salida
    WHERE id_solicitud = p_id_solicitud FOR UPDATE;
    IF v_estado_solicitud IS DISTINCT FROM 'Aprobada' THEN
        RAISE EXCEPTION 'La solicitud debe estar aprobada antes de entregar materiales.';
    END IF;

    SELECT cantidad_solicitada INTO v_cantidad_solicitada FROM detalle_solicitud_salida
    WHERE id_solicitud = p_id_solicitud AND id_elemento = p_id_elemento;
    IF v_cantidad_solicitada IS NULL OR p_cantidad > v_cantidad_solicitada THEN
        RAISE EXCEPTION 'La cantidad entregada no puede superar la cantidad solicitada.';
    END IF;

    SELECT cantidad_disponible INTO v_disponible FROM inventario_ubicacion
    WHERE id_elemento = p_id_elemento AND id_ubicacion = p_id_ubicacion FOR UPDATE;
    IF COALESCE(v_disponible,0) < p_cantidad THEN
        RAISE EXCEPTION 'La cantidad solicitada supera el saldo disponible.';
    END IF;

    UPDATE inventario_ubicacion
    SET cantidad_disponible = cantidad_disponible - p_cantidad,
        fecha_actualizacion = CURRENT_TIMESTAMP
    WHERE id_elemento = p_id_elemento AND id_ubicacion = p_id_ubicacion;

    INSERT INTO movimiento_trazabilidad
        (tipo_movimiento, id_elemento, cantidad, id_ubicacion_origen,
         id_usuario_registra, id_usuario_autoriza, id_usuario_receptor,
         ficha_formacion, finalidad, observaciones, id_solicitud)
    VALUES ('Salida por consumo', p_id_elemento, p_cantidad, p_id_ubicacion,
            p_id_usuario_registra, p_id_usuario_autoriza, p_id_usuario_receptor,
            p_ficha, p_finalidad, 'Salida confirmada', p_id_solicitud)
    RETURNING id_movimiento INTO v_id_movimiento;

    UPDATE detalle_solicitud_salida SET cantidad_entregada = p_cantidad
    WHERE id_solicitud = p_id_solicitud AND id_elemento = p_id_elemento;

    UPDATE solicitud_salida
    SET estado_solicitud = 'Entregada', fecha_entrega = CURRENT_TIMESTAMP,
        id_usuario_entrega = p_id_usuario_registra, id_usuario_receptor = p_id_usuario_receptor
    WHERE id_solicitud = p_id_solicitud;

    INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, descripcion)
    VALUES (p_id_usuario_registra, 'Registrar salida de consumo', 'movimiento_trazabilidad',
            v_id_movimiento, 'Salida autorizada para ficha ' || p_ficha);

    RETURN v_id_movimiento;
END;
$$;

-- Registrar traslado
CREATE OR REPLACE FUNCTION registrar_traslado(
    p_id_elemento          INT,
    p_id_ubicacion_origen  INT,
    p_id_ubicacion_destino INT,
    p_cantidad             NUMERIC,
    p_id_usuario_registra  INT,
    p_id_usuario_custodio  INT,
    p_observaciones        TEXT DEFAULT NULL
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
    v_disponible    NUMERIC;
    v_id_movimiento INT;
BEGIN
    IF COALESCE(p_cantidad,0) <= 0 THEN RAISE EXCEPTION 'La cantidad trasladada debe ser mayor que cero.'; END IF;
    IF p_id_ubicacion_origen = p_id_ubicacion_destino THEN
        RAISE EXCEPTION 'Origen y destino deben ser diferentes.';
    END IF;
    IF p_id_usuario_custodio IS NULL THEN RAISE EXCEPTION 'Debe registrarse el custodio del traslado.'; END IF;

    SELECT cantidad_disponible INTO v_disponible FROM inventario_ubicacion
    WHERE id_elemento = p_id_elemento AND id_ubicacion = p_id_ubicacion_origen FOR UPDATE;

    IF COALESCE(v_disponible,0) < p_cantidad THEN
        RAISE EXCEPTION 'No existe saldo suficiente en la ubicación de origen.';
    END IF;

    UPDATE inventario_ubicacion
    SET cantidad_disponible = cantidad_disponible - p_cantidad,
        fecha_actualizacion = CURRENT_TIMESTAMP
    WHERE id_elemento = p_id_elemento AND id_ubicacion = p_id_ubicacion_origen;

    INSERT INTO inventario_ubicacion (id_elemento, id_ubicacion, cantidad_disponible, cantidad_prestada)
    VALUES (p_id_elemento, p_id_ubicacion_destino, p_cantidad, 0)
    ON CONFLICT (id_elemento, id_ubicacion)
    DO UPDATE SET cantidad_disponible = inventario_ubicacion.cantidad_disponible + EXCLUDED.cantidad_disponible,
                  fecha_actualizacion = CURRENT_TIMESTAMP;

    INSERT INTO movimiento_trazabilidad
        (tipo_movimiento, id_elemento, cantidad, id_ubicacion_origen,
         id_ubicacion_destino, id_usuario_registra, id_usuario_custodio, observaciones)
    VALUES ('Traslado', p_id_elemento, p_cantidad, p_id_ubicacion_origen,
            p_id_ubicacion_destino, p_id_usuario_registra, p_id_usuario_custodio, p_observaciones)
    RETURNING id_movimiento INTO v_id_movimiento;

    INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro, descripcion)
    VALUES (p_id_usuario_registra, 'Registrar traslado', 'movimiento_trazabilidad',
            v_id_movimiento, 'Traslado con custodio ' || p_id_usuario_custodio);

    RETURN v_id_movimiento;
END;
$$;

COMMIT;

-- ============================================================
-- VISTAS
-- ============================================================

CREATE OR REPLACE VIEW vista_inventario AS
SELECT e.id_elemento, e.codigo_unico, e.nombre AS elemento,
       c.nombre AS categoria, c.es_consumible,
       u.codigo AS codigo_ubicacion, u.nombre AS ubicacion,
       iu.cantidad_disponible, iu.cantidad_prestada,
       e.unidad_medida, e.estado_actual, iu.fecha_actualizacion
FROM elemento_inventario e
JOIN categoria c           ON c.id_categoria = e.id_categoria
JOIN inventario_ubicacion iu ON iu.id_elemento = e.id_elemento
JOIN ubicacion u           ON u.id_ubicacion  = iu.id_ubicacion;

CREATE OR REPLACE VIEW vista_trazabilidad AS
SELECT m.id_movimiento, m.tipo_movimiento,
       e.codigo_unico, e.nombre AS elemento, m.cantidad, m.fecha_hora,
       uo.nombre  AS ubicacion_origen,
       ud.nombre  AS ubicacion_destino,
       ur.nombre_completo AS usuario_registra,
       ua.nombre_completo AS usuario_autoriza,
       ure.nombre_completo AS usuario_receptor,
       uc.nombre_completo  AS custodio,
       m.procedencia, m.ficha_formacion, m.finalidad, m.observaciones
FROM movimiento_trazabilidad m
JOIN elemento_inventario e    ON e.id_elemento  = m.id_elemento
LEFT JOIN ubicacion uo        ON uo.id_ubicacion = m.id_ubicacion_origen
LEFT JOIN ubicacion ud        ON ud.id_ubicacion = m.id_ubicacion_destino
LEFT JOIN usuario ur          ON ur.id_usuario   = m.id_usuario_registra
LEFT JOIN usuario ua          ON ua.id_usuario   = m.id_usuario_autoriza
LEFT JOIN usuario ure         ON ure.id_usuario  = m.id_usuario_receptor
LEFT JOIN usuario uc          ON uc.id_usuario   = m.id_usuario_custodio;

CREATE OR REPLACE VIEW vista_prestamos_pendientes AS
SELECT p.id_prestamo, e.codigo_unico, e.nombre AS elemento,
       p.cantidad, u.nombre AS ubicacion_origen,
       p.fecha_entrega, p.fecha_devolucion_prevista,
       ue.nombre_completo AS responsable_entrega,
       ur.nombre_completo AS responsable_receptor,
       ua.nombre_completo AS responsable_autorizador,
       p.estado_prestamo
FROM prestamo p
JOIN elemento_inventario e ON e.id_elemento     = p.id_elemento
JOIN ubicacion u           ON u.id_ubicacion    = p.id_ubicacion_origen
JOIN usuario ue            ON ue.id_usuario     = p.id_usuario_entrega
JOIN usuario ur            ON ur.id_usuario     = p.id_usuario_receptor
JOIN usuario ua            ON ua.id_usuario     = p.id_usuario_autoriza
WHERE p.estado_prestamo = 'Activo';

CREATE OR REPLACE VIEW vista_reporte_consumos AS
SELECT e.id_elemento, e.codigo_unico, e.nombre AS elemento,
       m.ficha_formacion,
       DATE_TRUNC('month', m.fecha_hora) AS mes,
       SUM(m.cantidad) AS cantidad_consumida
FROM movimiento_trazabilidad m
JOIN elemento_inventario e ON e.id_elemento = m.id_elemento
WHERE m.tipo_movimiento = 'Salida por consumo'
GROUP BY e.id_elemento, e.codigo_unico, e.nombre,
         m.ficha_formacion, DATE_TRUNC('month', m.fecha_hora);

-- ============================================================
-- VERIFICACIÓN FINAL
-- ============================================================

SELECT 'ubicacion'               AS tabla, COUNT(*) AS registros FROM ubicacion
UNION ALL
SELECT 'categoria',                          COUNT(*) FROM categoria
UNION ALL
SELECT 'usuario',                            COUNT(*) FROM usuario
UNION ALL
SELECT 'elemento_inventario',                COUNT(*) FROM elemento_inventario
UNION ALL
SELECT 'inventario_ubicacion',               COUNT(*) FROM inventario_ubicacion
UNION ALL
SELECT 'solicitud_salida',                   COUNT(*) FROM solicitud_salida
UNION ALL
SELECT 'detalle_solicitud_salida',           COUNT(*) FROM detalle_solicitud_salida
UNION ALL
SELECT 'prestamo',                           COUNT(*) FROM prestamo
UNION ALL
SELECT 'movimiento_trazabilidad',            COUNT(*) FROM movimiento_trazabilidad
UNION ALL
SELECT 'novedad_incidencia',                 COUNT(*) FROM novedad_incidencia
UNION ALL
SELECT 'auditoria',                          COUNT(*) FROM auditoria;
