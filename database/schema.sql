-- =====================================================
-- Sistema de Notas Académicas
-- Script SQL completo para MySQL (XAMPP)
-- =====================================================
-- Ejecutar en phpMyAdmin o MySQL CLI
-- Crear la base de datos y todas las tablas con datos de prueba
-- =====================================================

CREATE DATABASE IF NOT EXISTS sistema_notas
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE sistema_notas;

-- =====================================================
-- TABLA: asignaturas
-- =====================================================
CREATE TABLE IF NOT EXISTS asignaturas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
-- TABLA: secciones
-- =====================================================
CREATE TABLE IF NOT EXISTS secciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    asignatura_id INT NOT NULL,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    semestre VARCHAR(10) NOT NULL,
    anio INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_seccion_asignatura
        FOREIGN KEY (asignatura_id) REFERENCES asignaturas(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- TABLA: estudiantes
-- =====================================================
CREATE TABLE IF NOT EXISTS estudiantes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rut VARCHAR(12) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
-- TABLA: inscripciones
-- =====================================================
CREATE TABLE IF NOT EXISTS inscripciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    seccion_id INT NOT NULL,
    estudiante_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_inscripcion_seccion
        FOREIGN KEY (seccion_id) REFERENCES secciones(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_inscripcion_estudiante
        FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT uq_inscripcion UNIQUE (seccion_id, estudiante_id)
) ENGINE=InnoDB;

-- =====================================================
-- TABLA: evaluaciones
-- =====================================================
CREATE TABLE IF NOT EXISTS evaluaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    seccion_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    tipo ENUM('Prueba','Tarea','Examen','Presentacion','Taller','Control','Proyecto','Laboratorio') NOT NULL,
    fecha DATE NOT NULL,
    ponderacion DECIMAL(5,2) NOT NULL CHECK (ponderacion > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_evaluacion_seccion
        FOREIGN KEY (seccion_id) REFERENCES secciones(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- TABLA: notas
-- =====================================================
CREATE TABLE IF NOT EXISTS notas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    evaluacion_id INT NOT NULL,
    inscripcion_id INT NOT NULL,
    nota DECIMAL(3,1) NOT NULL CHECK (nota >= 1.0 AND nota <= 7.0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_nota_evaluacion
        FOREIGN KEY (evaluacion_id) REFERENCES evaluaciones(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_nota_inscripcion
        FOREIGN KEY (inscripcion_id) REFERENCES inscripciones(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT uq_nota UNIQUE (evaluacion_id, inscripcion_id)
) ENGINE=InnoDB;

-- =====================================================
-- DATOS DE PRUEBA
-- =====================================================

-- Asignaturas
INSERT INTO asignaturas (codigo, nombre, descripcion) VALUES
('INF-101', 'Introducción a la Programación', 'Fundamentos de programación y algoritmos'),
('INF-205', 'Base de Datos', 'Diseño y administración de bases de datos relacionales'),
('IGR-012', 'Aseguramiento de la Calidad', 'Gestión de calidad de software y estándares');

-- Secciones
INSERT INTO secciones (asignatura_id, codigo, nombre, semestre, anio) VALUES
(1, 'INF-101-001', 'Introducción a la Programación - Sección 001', '1', 2025),
(1, 'INF-101-002', 'Introducción a la Programación - Sección 002', '1', 2025),
(2, 'INF-205-001', 'Base de Datos - Sección 001', '2', 2025),
(3, 'IGR-012-001', 'Aseguramiento de la Calidad - Sección 001', '1', 2025);

-- Estudiantes
INSERT INTO estudiantes (rut, nombre, email) VALUES
('20.123.456-7', 'Juan Pérez', 'juan.perez@alumno.cl'),
('20.234.567-8', 'María González', 'maria.gonzalez@alumno.cl'),
('20.345.678-9', 'Carlos Muñoz', 'carlos.munoz@alumno.cl'),
('20.456.789-0', 'Ana Silva', 'ana.silva@alumno.cl'),
('20.567.890-1', 'Pedro Torres', 'pedro.torres@alumno.cl'),
('20.678.901-2', 'Laura Díaz', 'laura.diaz@alumno.cl'),
('20.789.012-3', 'Diego Rojas', 'diego.rojas@alumno.cl'),
('20.890.123-4', 'Camila Vargas', 'camila.vargas@alumno.cl');

-- Inscripciones (Sección 1: INF-101-001)
INSERT INTO inscripciones (seccion_id, estudiante_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5);

-- Inscripciones (Sección 4: IGR-012-001)
INSERT INTO inscripciones (seccion_id, estudiante_id) VALUES
(4, 1), (4, 2), (4, 6), (4, 7), (4, 8);

-- Evaluaciones para Sección 1 (INF-101-001) - Ponderación total = 100%
INSERT INTO evaluaciones (seccion_id, nombre, tipo, fecha, ponderacion) VALUES
(1, 'Control 1 - Variables y Tipos', 'Control', '2025-03-15', 10.00),
(1, 'Prueba 1 - Estructuras de Control', 'Prueba', '2025-04-10', 20.00),
(1, 'Tarea 1 - Algoritmos Básicos', 'Tarea', '2025-04-25', 10.00),
(1, 'Proyecto 1 - Programa Integrador', 'Proyecto', '2025-05-20', 20.00),
(1, 'Prueba 2 - Funciones y Arreglos', 'Prueba', '2025-06-15', 20.00),
(1, 'Examen Final', 'Examen', '2025-07-10', 20.00);

-- Evaluaciones para Sección 4 (IGR-012-001) - Ponderación total = 100%
INSERT INTO evaluaciones (seccion_id, nombre, tipo, fecha, ponderacion) VALUES
(4, 'Control 1 - Conceptos de Calidad', 'Control', '2025-03-20', 10.00),
(4, 'Tarea 1 - Normas ISO', 'Tarea', '2025-04-15', 15.00),
(4, 'Presentación 1 - Modelo de Calidad', 'Presentacion', '2025-05-05', 15.00),
(4, 'Prueba 1 - Procesos de QA', 'Prueba', '2025-05-25', 20.00),
(4, 'Taller 1 - Casos de Prueba', 'Taller', '2025-06-10', 15.00),
(4, 'Examen Final', 'Examen', '2025-07-15', 25.00);

-- Notas para Sección 1, Evaluación 1 (Control 1 - 10%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(1, 1, 6.5), (1, 2, 5.8), (1, 3, 4.2), (1, 4, 7.0), (1, 5, 3.5);

-- Notas para Sección 1, Evaluación 2 (Prueba 1 - 20%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(2, 1, 6.0), (2, 2, 5.5), (2, 3, 4.8), (2, 4, 6.2), (2, 5, 4.0);

-- Notas para Sección 1, Evaluación 3 (Tarea 1 - 10%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(3, 1, 7.0), (3, 2, 6.5), (3, 3, 5.0), (3, 4, 6.8), (3, 5, 3.8);

-- Notas para Sección 1, Evaluación 4 (Proyecto 1 - 20%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(4, 1, 6.3), (4, 2, 5.2), (4, 3, 4.5), (4, 4, 6.5), (4, 5, 4.2);

-- Notas para Sección 1, Evaluación 5 (Prueba 2 - 20%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(5, 1, 5.8), (5, 2, 6.0), (5, 3, 3.9), (5, 4, 5.5), (5, 5, 4.5);

-- Notas para Sección 1, Evaluación 6 (Examen Final - 20%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(6, 1, 6.0), (6, 2, 5.5), (6, 3, 4.0), (6, 4, 6.0), (6, 5, 3.8);

-- Notas para Sección 4, Evaluación 7 (Control 1 - 10%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(7, 6, 6.0), (7, 7, 5.5), (7, 8, 4.8), (7, 9, 6.5), (7, 10, 5.0);

-- Notas para Sección 4, Evaluación 8 (Tarea 1 - 15%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(8, 6, 6.5), (8, 7, 5.0), (8, 8, 5.5), (8, 9, 7.0), (8, 10, 4.5);

-- Notas para Sección 4, Evaluación 9 (Presentación 1 - 15%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(9, 6, 5.8), (9, 7, 6.2), (9, 8, 4.5), (9, 9, 6.0), (9, 10, 5.5);

-- Notas para Sección 4, Evaluación 10 (Prueba 1 - 20%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(10, 6, 6.0), (10, 7, 5.0), (10, 8, 4.2), (10, 9, 6.5), (10, 10, 4.8);

-- Notas para Sección 4, Evaluación 11 (Taller 1 - 15%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(11, 6, 6.2), (11, 7, 5.8), (11, 8, 5.0), (11, 9, 6.8), (11, 10, 4.0);

-- Notas para Sección 4, Evaluación 12 (Examen Final - 25%)
INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES
(12, 6, 5.5), (12, 7, 6.0), (12, 8, 4.8), (12, 9, 6.2), (12, 10, 5.0);

-- =====================================================
-- VISTAS AUXILIARES
-- =====================================================

-- Vista: Notas finales ponderadas por sección
CREATE OR REPLACE VIEW vw_notas_finales AS
SELECT
    s.id AS seccion_id,
    s.codigo AS seccion_codigo,
    s.nombre AS seccion_nombre,
    a.codigo AS asignatura_codigo,
    a.nombre AS asignatura_nombre,
    e.rut,
    e.nombre AS estudiante_nombre,
    e.email,
    ins.id AS inscripcion_id,
    ROUND(SUM(n.nota * ev.ponderacion) / 100, 1) AS nota_final_ponderada,
    SUM(ev.ponderacion) AS ponderacion_evaluada,
    COUNT(n.id) AS evaluaciones_con_nota,
    (SELECT COUNT(*) FROM evaluaciones ev2 WHERE ev2.seccion_id = s.id) AS total_evaluaciones
FROM secciones s
JOIN asignaturas a ON s.asignatura_id = a.id
JOIN inscripciones ins ON ins.seccion_id = s.id
JOIN estudiantes e ON ins.estudiante_id = e.id
LEFT JOIN notas n ON n.inscripcion_id = ins.id
LEFT JOIN evaluaciones ev ON n.evaluacion_id = ev.id
GROUP BY s.id, e.id, ins.id
ORDER BY s.id, e.nombre;

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
