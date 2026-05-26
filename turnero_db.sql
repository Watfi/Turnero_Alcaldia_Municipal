-- ============================================================
--  Turnero Municipal — La Virginia, Risaralda
--  Script completo para phpMyAdmin / XAMPP
--
--  INSTRUCCIONES:
--  1. Abra phpMyAdmin → Seleccione la base de datos "turnero_db"
--     (créela si no existe: Nueva → Nombre: turnero_db, Cotejamiento: utf8mb4_unicode_ci)
--  2. Vaya a la pestaña "Importar"
--  3. Seleccione este archivo y haga clic en "Continuar"
--  4. Inicie Spring Boot normalmente (las tablas ya estarán listas)
--
--  NOTA: Si prefiere que Spring Boot cree las tablas solo,
--  simplemente cree la base de datos vacía y ejecute la app.
--  DataInitializer.java cargará los datos automáticamente.
-- ============================================================

SET NAMES utf8mb4;
SET time_zone = '-05:00';          -- Colombia UTC-5
SET foreign_key_checks = 0;
SET sql_mode = 'NO_AUTO_VALUE_ON_ZERO';

-- ─── Base de datos ────────────────────────────────────────────────────────────
CREATE DATABASE IF NOT EXISTS `turnero_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `turnero_db`;

-- ─── Tabla: secretarias ───────────────────────────────────────────────────────
DROP TABLE IF EXISTS `secretarias`;
CREATE TABLE `secretarias` (
  `id`             BIGINT        NOT NULL AUTO_INCREMENT,
  `nombre`         VARCHAR(255)  NOT NULL,
  `codigo`         VARCHAR(5)    NOT NULL,
  `descripcion`    VARCHAR(500)      NULL,
  `color_primario` VARCHAR(10)       NULL,
  `icono`          VARCHAR(50)       NULL,
  `activa`         TINYINT(1)    NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_secretaria_nombre` (`nombre`),
  UNIQUE KEY `uk_secretaria_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Tabla: servicios ─────────────────────────────────────────────────────────
DROP TABLE IF EXISTS `servicios`;
CREATE TABLE `servicios` (
  `id`              BIGINT        NOT NULL AUTO_INCREMENT,
  `nombre`          VARCHAR(255)  NOT NULL,
  `codigo`          VARCHAR(6)    NOT NULL,
  `descripcion`     VARCHAR(300)      NULL,
  `secretaria_id`   BIGINT        NOT NULL,
  `contador_actual` INT           NOT NULL DEFAULT 0,
  `activo`          TINYINT(1)    NOT NULL DEFAULT 1,
  `aplica_aging`    TINYINT(1)    NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_servicio_codigo` (`codigo`),
  CONSTRAINT `fk_servicio_secretaria`
    FOREIGN KEY (`secretaria_id`) REFERENCES `secretarias` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Tabla: turnos ────────────────────────────────────────────────────────────
DROP TABLE IF EXISTS `turnos`;
CREATE TABLE `turnos` (
  `id`                BIGINT       NOT NULL AUTO_INCREMENT,
  `numero_turno`      VARCHAR(15)  NOT NULL,
  `numero`            INT          NOT NULL,
  `prioridad`         VARCHAR(20)  NOT NULL,
  `estado`            VARCHAR(20)  NOT NULL DEFAULT 'ESPERANDO',
  `servicio_id`       BIGINT       NOT NULL,
  `nombre_ciudadano`  VARCHAR(120) NOT NULL,
  `correo`            VARCHAR(255) NOT NULL,
  `fecha_creacion`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_llamado`     DATETIME         NULL,
  `fecha_finalizacion`DATETIME         NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_turno_numero` (`numero_turno`),
  KEY `idx_turno_estado`         (`estado`),
  KEY `idx_turno_servicio_estado`(`servicio_id`, `estado`),
  CONSTRAINT `fk_turno_servicio`
    FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET foreign_key_checks = 1;

-- ─── Datos: Secretarías ───────────────────────────────────────────────────────
INSERT INTO `secretarias` (`nombre`, `codigo`, `descripcion`, `color_primario`, `icono`, `activa`) VALUES
('Secretaría de Hacienda',  'HAC', 'Trámites tributarios: predial, industria y comercio, certificaciones', '#1a6b3a', 'account_balance',   1),
('Secretaría de Salud',     'SAL', 'Servicios de salud pública, afiliaciones y programas de bienestar',    '#0077b6', 'health_and_safety', 1),
('Secretaría de Deporte',   'DEP', 'Inscripciones, eventos deportivos y recreación comunitaria',            '#e07b24', 'sports_soccer',     1),
('Secretaría de Gobierno',  'GOB', 'Licencias, permisos, convivencia y seguridad ciudadana',               '#1a237e', 'gavel',             1),
('Secretaría de Turismo',   'TUR', 'Fomento turístico, información y apoyo a emprendedores',               '#00796b', 'travel_explore',    1),
('Atención Institucional',  'INS', 'Atención general, Adulto Mayor y trámites de vivienda',                '#5c6bc0', 'apartment',         1);

-- ─── Datos: Servicios — Hacienda (id=1) ──────────────────────────────────────
INSERT INTO `servicios` (`nombre`, `codigo`, `descripcion`, `secretaria_id`, `contador_actual`, `activo`, `aplica_aging`) VALUES
('Impuesto Predial',            'HAC1', 'Pago, consulta y acuerdos de pago del impuesto predial',                1, 0, 1, 0),
('Industria y Comercio',        'HAC2', 'Declaraciones y pagos de impuesto de industria y comercio',             1, 0, 1, 0),
('Certificaciones Tributarias', 'HAC3', 'Paz y salvo, estados de cuenta y certificados',                        1, 0, 1, 0),
('Acuerdos de Pago',            'HAC4', 'Negociación de facilidades de pago para deudas tributarias',            1, 0, 1, 0);

-- ─── Datos: Servicios — Salud (id=2) ─────────────────────────────────────────
INSERT INTO `servicios` (`nombre`, `codigo`, `descripcion`, `secretaria_id`, `contador_actual`, `activo`, `aplica_aging`) VALUES
('Consulta Médica General',  'SAL1', 'Atención médica general para la comunidad',            2, 0, 1, 0),
('Vacunación',               'SAL2', 'Aplicación del esquema de vacunación',                 2, 0, 1, 0),
('Afiliación SGSSS',         'SAL3', 'Trámites de afiliación al sistema de salud',           2, 0, 1, 0),
('Programas de Bienestar',   'SAL4', 'Adulto Mayor, Discapacidad, Materno-Infantil',         2, 0, 1, 0);

-- ─── Datos: Servicios — Deporte (id=3) ───────────────────────────────────────
INSERT INTO `servicios` (`nombre`, `codigo`, `descripcion`, `secretaria_id`, `contador_actual`, `activo`, `aplica_aging`) VALUES
('Inscripciones Deportivas', 'DEP1', 'Inscripción a escuelas y eventos deportivos municipales',   3, 0, 1, 0),
('Subsidios y Apoyos',       'DEP2', 'Solicitud de apoyos para deportistas de alto rendimiento',   3, 0, 1, 0),
('Reserva de Escenarios',    'DEP3', 'Reserva de canchas, polideportivos y parques',               3, 0, 1, 0);

-- ─── Datos: Servicios — Gobierno (id=4) ──────────────────────────────────────
INSERT INTO `servicios` (`nombre`, `codigo`, `descripcion`, `secretaria_id`, `contador_actual`, `activo`, `aplica_aging`) VALUES
('Licencias y Permisos',  'GOB1', 'Licencias de funcionamiento, eventos y movilización',                      4, 0, 1, 0),
('PQRS',                  'PQRS', 'Peticiones, Quejas, Reclamos y Sugerencias — aplica aging 10 min',         4, 0, 1, 1),
('Convivencia Ciudadana', 'GOB3', 'Mediación de conflictos y contravenciones',                                 4, 0, 1, 0);

-- ─── Datos: Servicios — Turismo (id=5) ───────────────────────────────────────
INSERT INTO `servicios` (`nombre`, `codigo`, `descripcion`, `secretaria_id`, `contador_actual`, `activo`, `aplica_aging`) VALUES
('Información Turística',  'TUR1', 'Guías, mapas y programas de visita al municipio',                5, 0, 1, 0),
('Registro de Prestadores','TUR2', 'Registro de hoteles, restaurantes y operadores turísticos',      5, 0, 1, 0),
('Eventos y Festividades', 'TUR3', 'Información y apoyo logístico para eventos turísticos',          5, 0, 1, 0);

-- ─── Datos: Servicios — Institucional (id=6) ─────────────────────────────────
INSERT INTO `servicios` (`nombre`, `codigo`, `descripcion`, `secretaria_id`, `contador_actual`, `activo`, `aplica_aging`) VALUES
('Atención Adulto Mayor', 'AM',   'Programas sociales y trámites especiales para adultos mayores',  6, 0, 1, 0),
('Trámites de Vivienda',  'VIV',  'Subsidios, legalización de predios y mejoramiento de vivienda',  6, 0, 1, 0),
('Atención General',      'INS1', 'Información y orientación ciudadana',                              6, 0, 1, 0);

-- ─── Verificación ─────────────────────────────────────────────────────────────
SELECT 'Secretarías cargadas:' AS '', COUNT(*) AS total FROM secretarias;
SELECT 'Servicios cargados:'   AS '', COUNT(*) AS total FROM servicios;
