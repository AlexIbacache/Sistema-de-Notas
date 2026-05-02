# Sistema de Notas Académicas — Documento de Diseño

## 1. Análisis del Problema

Un profesor universitario utiliza planillas Excel para gestionar notas de sus asignaturas, secciones, estudiantes y evaluaciones. Esto genera problemas de consistencia, duplicación, pérdida de datos y dificultad para calcular notas ponderadas. Se requiere una aplicación web local que reemplace Excel con un sistema estructurado, relacional y fácil de usar.

---

## 2. Requisitos

### 2.1 Funcionales

| ID | Requisito |
|----|-----------|
| RF-01 | Crear, editar, listar y eliminar asignaturas |
| RF-02 | Crear, editar, listar y eliminar secciones (vinculadas a una asignatura) |
| RF-03 | Crear, editar, listar y eliminar estudiantes |
| RF-04 | Asociar estudiantes a una sección (inscripción) |
| RF-05 | Crear, editar, listar y eliminar evaluaciones por sección |
| RF-06 | Definir ponderación (%) por evaluación |
| RF-07 | Validar suma de ponderaciones ≤ 100% |
| RF-08 | Registrar, editar y eliminar notas (escala 1.0–7.0) |
| RF-09 | Ver notas de un estudiante por asignatura/sección |
| RF-10 | Ver todas las notas del curso (vista tipo planilla) |
| RF-11 | Calcular nota final ponderada por estudiante |
| RF-12 | Mostrar porcentaje acumulado y restante |
| RF-13 | Generar reportes por asignatura y sección |
| RF-14 | Exportar reportes a Excel (.xlsx) y CSV (.csv) |

### 2.2 No Funcionales

| ID | Requisito |
|----|-----------|
| RNF-01 | Aplicación web ejecutable en máquina local |
| RNF-02 | Base de datos MySQL vía XAMPP |
| RNF-03 | Sin autenticación (un solo usuario: Profesor) |
| RNF-04 | Respuesta de API < 500ms para consultas simples |
| RNF-05 | Frontend responsive básico |
| RNF-06 | Código legible y mantenible para un estudiante |
| RNF-07 | Sin dependencias externas innecesarias |

---

## 3. Casos de Uso

| CU | Actor | Descripción |
|----|-------|-------------|
| CU-01 | Profesor | Gestiona asignaturas (CRUD) |
| CU-02 | Profesor | Gestiona secciones (CRUD) vinculadas a asignaturas |
| CU-03 | Profesor | Gestiona estudiantes (CRUD) |
| CU-04 | Profesor | Inscribe estudiantes en una sección |
| CU-05 | Profesor | Gestiona evaluaciones con tipo y ponderación |
| CU-06 | Profesor | Registra notas por estudiante y evaluación |
| CU-07 | Profesor | Consulta vista planilla con todas las notas |
| CU-08 | Profesor | Consulta detalle de notas de un estudiante |
| CU-09 | Profesor | Exporta reporte a Excel o CSV |

---

## 4. Modelo Entidad-Relación

```
┌──────────────┐       ┌──────────────┐
│  ASIGNATURAS │ 1───N │  SECCIONES   │
├──────────────┤       ├──────────────┤
│ PK id        │       │ PK id        │
│    codigo    │       │ FK asignatura│
│    nombre    │       │    codigo    │
│    descripcion│      │    nombre    │
│    timestamps│       │    semestre  │
└──────────────┘       │    anio      │
                       │    timestamps│
                       └──────┬───────┘
                              │
                    ┌─────────┴──────────┐
                    │                    │
              ┌─────▼─────┐      ┌──────▼──────┐
              │INSCRIPCIONES│     │ EVALUACIONES │
              ├────────────┤     ├──────────────┤
              │ PK id      │     │ PK id        │
              │ FK seccion │     │ FK seccion   │
              │ FK estudiante│   │    nombre    │
              │ timestamps │     │    tipo      │
              └─────┬──────┘     │    fecha     │
                    │            │    ponderacion│
                    │            │    timestamps│
                    │            └──────┬───────┘
                    │                   │
                    │            ┌──────▼──────┐
                    └───────────►│   NOTAS     │
                                 ├─────────────┤
                                 │ PK id       │
                                 │ FK evaluacion│
                                 │ FK inscripcion│
                                 │    nota     │
                                 └─────────────┘

┌──────────────┐
│ ESTUDIANTES  │
├──────────────┤
│ PK id        │
│    rut       │
│    nombre    │
│    email     │
│    timestamps│
└──────────────┘
```

---

## 5. Diagrama Lógico de Base de Datos

### asignaturas
| Columna | Tipo | Restricción |
|---------|------|-------------|
| id | INT AUTO_INCREMENT | PRIMARY KEY |
| codigo | VARCHAR(20) | UNIQUE, NOT NULL |
| nombre | VARCHAR(100) | NOT NULL |
| descripcion | TEXT | NULL |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP |

### secciones
| Columna | Tipo | Restricción |
|---------|------|-------------|
| id | INT AUTO_INCREMENT | PRIMARY KEY |
| asignatura_id | INT | FOREIGN KEY → asignaturas.id, NOT NULL |
| codigo | VARCHAR(20) | UNIQUE, NOT NULL |
| nombre | VARCHAR(100) | NOT NULL |
| semestre | VARCHAR(10) | NOT NULL |
| anio | INT | NOT NULL |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP |

### estudiantes
| Columna | Tipo | Restricción |
|---------|------|-------------|
| id | INT AUTO_INCREMENT | PRIMARY KEY |
| rut | VARCHAR(12) | UNIQUE, NOT NULL |
| nombre | VARCHAR(100) | NOT NULL |
| email | VARCHAR(100) | UNIQUE, NOT NULL |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP |

### inscripciones
| Columna | Tipo | Restricción |
|---------|------|-------------|
| id | INT AUTO_INCREMENT | PRIMARY KEY |
| seccion_id | INT | FOREIGN KEY → secciones.id, NOT NULL |
| estudiante_id | INT | FOREIGN KEY → estudiantes.id, NOT NULL |
| UNIQUE(seccion_id, estudiante_id) | | Evita duplicados |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

### evaluaciones
| Columna | Tipo | Restricción |
|---------|------|-------------|
| id | INT AUTO_INCREMENT | PRIMARY KEY |
| seccion_id | INT | FOREIGN KEY → secciones.id, NOT NULL |
| nombre | VARCHAR(100) | NOT NULL |
| tipo | ENUM(...) | NOT NULL |
| fecha | DATE | NOT NULL |
| ponderacion | DECIMAL(5,2) | NOT NULL, CHECK > 0 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP |

### notas
| Columna | Tipo | Restricción |
|---------|------|-------------|
| id | INT AUTO_INCREMENT | PRIMARY KEY |
| evaluacion_id | INT | FOREIGN KEY → evaluaciones.id, NOT NULL |
| inscripcion_id | INT | FOREIGN KEY → inscripciones.id, NOT NULL |
| nota | DECIMAL(3,1) | NOT NULL, CHECK 1.0–7.0 |
| UNIQUE(evaluacion_id, inscripcion_id) | | Evita notas duplicadas |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP |

---

## 6. Estructura del Proyecto

```
Sistema de Notas/
├── database/
│   └── schema.sql
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── routes/
│   │   ├── asignaturas.js
│   │   ├── secciones.js
│   │   ├── estudiantes.js
│   │   ├── inscripciones.js
│   │   ├── evaluaciones.js
│   │   ├── notas.js
│   │   └── reportes.js
│   └── controllers/
│       ├── asignaturas.js
│       ├── secciones.js
│       ├── estudiantes.js
│       ├── inscripciones.js
│       ├── evaluaciones.js
│       ├── notas.js
│       └── reportes.js
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── api.js
│       ├── app.js
│       ├── asignaturas.js
│       ├── secciones.js
│       ├── estudiantes.js
│       ├── evaluaciones.js
│       ├── notas.js
│       └── reportes.js
├── DOCUMENTACION.md
└── README.md
```

---

## 7. Endpoints de la API

### Asignaturas
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/asignaturas | Listar todas |
| GET | /api/asignaturas/:id | Obtener una |
| POST | /api/asignaturas | Crear |
| PUT | /api/asignaturas/:id | Editar |
| DELETE | /api/asignaturas/:id | Eliminar |

### Secciones
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/secciones | Listar todas |
| GET | /api/secciones/:id | Obtener una |
| GET | /api/secciones/asignatura/:asignaturaId | Por asignatura |
| POST | /api/secciones | Crear |
| PUT | /api/secciones/:id | Editar |
| DELETE | /api/secciones/:id | Eliminar |

### Estudiantes
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/estudiantes | Listar todos |
| GET | /api/estudiantes/:id | Obtener uno |
| POST | /api/estudiantes | Crear |
| PUT | /api/estudiantes/:id | Editar |
| DELETE | /api/estudiantes/:id | Eliminar |

### Inscripciones
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/inscripciones/seccion/:seccionId | Listar por sección |
| POST | /api/inscripciones | Inscribir estudiante |
| DELETE | /api/inscripciones/:id | Eliminar inscripción |

### Evaluaciones
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/evaluaciones/seccion/:seccionId | Listar por sección |
| GET | /api/evaluaciones/seccion/:seccionId/ponderacion-acumulada | Obtener % acumulado |
| POST | /api/evaluaciones | Crear |
| PUT | /api/evaluaciones/:id | Editar |
| DELETE | /api/evaluaciones/:id | Eliminar |

### Notas
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/notas/evaluacion/:evaluacionId | Notas de una evaluación |
| GET | /api/notas/seccion/:seccionId | Todas las notas de una sección (vista planilla) |
| POST | /api/notas | Registrar nota |
| PUT | /api/notas/:id | Editar nota |
| DELETE | /api/notas/:id | Eliminar nota |

### Reportes
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/reportes/seccion/:seccionId/xlsx | Exportar Excel |
| GET | /api/reportes/seccion/:seccionId/csv | Exportar CSV |
| GET | /api/reportes/seccion/:seccionId | Reporte JSON con notas finales |

---

## 8. Pantallas Principales

1. **Dashboard** — Resumen general con listado de asignaturas
2. **Gestión de Asignaturas** — CRUD asignaturas
3. **Gestión de Secciones** — CRUD secciones, filtro por asignatura
4. **Gestión de Estudiantes** — CRUD estudiantes
5. **Vista Sección** — Lista de estudiantes inscritos + evaluaciones + botón para ir a notas
6. **Vista Planilla de Notas** — Tabla: filas = estudiantes, columnas = evaluaciones, celdas = notas editables
7. **Detalle Estudiante** — Notas de un estudiante con nota final ponderada
8. **Reportes** — Selección de sección, vista resumen, botones exportar

---

## 9. Flujo de Navegación

```
Dashboard
  └── Asignaturas (CRUD)
        └── Secciones de una Asignatura (CRUD)
              └── Vista Sección
                    ├── Estudiantes Inscritos (CRUD inscripción)
                    ├── Evaluaciones (CRUD)
                    │     └── Notas (planilla)
                    │           └── Detalle por estudiante
                    └── Reportes → Exportar Excel/CSV
  └── Estudiantes (CRUD global)
```

---

## 10. Validaciones del Sistema

| Regla | Validación |
|-------|-----------|
| Nota | 1.0 ≤ nota ≤ 7.0, decimales permitidos |
| Ponderación | > 0, suma total ≤ 100% |
| Nota final | Redondeo a 1 decimal |
| Estudiante en sección | No duplicar (UNIQUE constraint) |
| Nota por evaluación/estudiante | No duplicar (UNIQUE constraint) |
| Código asignatura | Único |
| Código sección | Único |
| RUT estudiante | Único |
| Email estudiante | Único |
| Fecha evaluación | Fecha válida |
| Tipo evaluación | Uno de los 8 tipos permitidos |

---

## 11. Tipos de Evaluación

Prueba, Tarea, Examen, Presentación, Taller, Control, Proyecto, Laboratorio

---

## 12. Librerías Requeridas

| Librería | Uso |
|----------|-----|
| express | Framework backend |
| mysql2 | Driver MySQL |
| cors | Permitir requests del frontend |
| xlsx (SheetJS) | Exportar Excel |
| (ninguna extra) | CSV se genera manualmente |
