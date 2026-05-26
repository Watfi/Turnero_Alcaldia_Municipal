-- ============================================================
-- Turnero Municipal La Virginia — Datos maestros de referencia
-- Este script es de DOCUMENTACIÓN.
-- La carga real la hace DataInitializer.java (CommandLineRunner).
-- Úselo solo si necesita poblar manualmente con ddl-auto=none.
-- ============================================================

-- ─── Secretarías ─────────────────────────────────────────────────────────────
INSERT INTO secretarias (nombre, codigo, descripcion, color_primario, icono, activa) VALUES
('Secretaría de Hacienda',    'HAC', 'Trámites tributarios: predial, industria y comercio, certificaciones', '#1a6b3a', 'account_balance',  true),
('Secretaría de Salud',       'SAL', 'Servicios de salud pública, afiliaciones y programas de bienestar',    '#0077b6', 'health_and_safety',true),
('Secretaría de Deporte',     'DEP', 'Inscripciones, eventos deportivos y recreación comunitaria',            '#e07b24', 'sports_soccer',    true),
('Secretaría de Gobierno',    'GOB', 'Licencias, permisos, convivencia y seguridad ciudadana',               '#1a237e', 'gavel',            true),
('Secretaría de Turismo',     'TUR', 'Fomento turístico, información y apoyo a emprendedores',               '#00796b', 'travel_explore',   true),
('Atención Institucional',    'INS', 'Atención general, Adulto Mayor y trámites de vivienda',                '#5c6bc0', 'apartment',        true);

-- ─── Servicios ───────────────────────────────────────────────────────────────
-- Hacienda (id=1)
INSERT INTO servicios (nombre, codigo, descripcion, secretaria_id, contador_actual, activo, aplica_aging) VALUES
('Impuesto Predial',           'HAC1', 'Pago, consulta y acuerdos de pago del impuesto predial',                    1, 0, true, false),
('Industria y Comercio',       'HAC2', 'Declaraciones y pagos de impuesto de industria y comercio',                 1, 0, true, false),
('Certificaciones Tributarias','HAC3', 'Paz y salvo, estados de cuenta y certificados',                             1, 0, true, false),
('Acuerdos de Pago',           'HAC4', 'Negociación de facilidades de pago para deudas tributarias',                1, 0, true, false);

-- Salud (id=2)
INSERT INTO servicios (nombre, codigo, descripcion, secretaria_id, contador_actual, activo, aplica_aging) VALUES
('Consulta Médica General',   'SAL1', 'Atención médica general para la comunidad',                                  2, 0, true, false),
('Vacunación',                'SAL2', 'Aplicación del esquema de vacunación',                                       2, 0, true, false),
('Afiliación SGSSS',          'SAL3', 'Trámites de afiliación al sistema de salud',                                 2, 0, true, false),
('Programas de Bienestar',    'SAL4', 'Adulto Mayor, Discapacidad, Materno-Infantil',                               2, 0, true, false);

-- Deporte (id=3)
INSERT INTO servicios (nombre, codigo, descripcion, secretaria_id, contador_actual, activo, aplica_aging) VALUES
('Inscripciones Deportivas',  'DEP1', 'Inscripción a escuelas y eventos deportivos municipales',                    3, 0, true, false),
('Subsidios y Apoyos',        'DEP2', 'Solicitud de apoyos para deportistas de alto rendimiento',                   3, 0, true, false),
('Reserva de Escenarios',     'DEP3', 'Reserva de canchas, polideportivos y parques',                               3, 0, true, false);

-- Gobierno (id=4)
INSERT INTO servicios (nombre, codigo, descripcion, secretaria_id, contador_actual, activo, aplica_aging) VALUES
('Licencias y Permisos',      'GOB1', 'Licencias de funcionamiento, eventos y movilización',                        4, 0, true, false),
('PQRS',                      'PQRS', 'Peticiones, Quejas, Reclamos y Sugerencias de cualquier dependencia',        4, 0, true, true),
('Convivencia Ciudadana',     'GOB3', 'Mediación de conflictos y contravenciones',                                  4, 0, true, false);

-- Turismo (id=5)
INSERT INTO servicios (nombre, codigo, descripcion, secretaria_id, contador_actual, activo, aplica_aging) VALUES
('Información Turística',     'TUR1', 'Guías, mapas y programas de visita al municipio',                            5, 0, true, false),
('Registro de Prestadores',   'TUR2', 'Registro de hoteles, restaurantes y operadores turísticos',                  5, 0, true, false),
('Eventos y Festividades',    'TUR3', 'Información y apoyo logístico para eventos turísticos',                      5, 0, true, false);

-- Institucional (id=6)
INSERT INTO servicios (nombre, codigo, descripcion, secretaria_id, contador_actual, activo, aplica_aging) VALUES
('Atención Adulto Mayor',     'AM',   'Programas sociales y trámites especiales para adultos mayores',              6, 0, true, false),
('Trámites de Vivienda',      'VIV',  'Subsidios, legalización de predios y mejoramiento de vivienda',              6, 0, true, false),
('Atención General',          'INS1', 'Información y orientación ciudadana',                                         6, 0, true, false);
