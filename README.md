# Sistema de Notas Academicas

Aplicacion web para la gestion de notas universitarias, disenada para reemplazar planillas Excel.

## Requisitos Previos

- **Node.js** v18 o superior
- **XAMPP** con MySQL corriendo
- Navegador web moderno

## Instalacion

### 1. Configurar Base de Datos

1. Iniciar **Apache** y **MySQL** desde el panel de XAMPP
2. Abrir **phpMyAdmin** en `http://localhost/phpmyadmin`
3. Ir a la pestana **SQL** o importar archivo
4. Ejecutar el script completo ubicado en `database/schema.sql`:
   - Click en **Importar** > seleccionar `database/schema.sql`
   - O copiar el contenido y pegarlo en la pestana SQL

Esto creara la base de datos `sistema_notas` con todas las tablas y datos de prueba.

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Iniciar el servidor

```bash
npm start
```

O en modo desarrollo (con auto-reinicio):

```bash
npm run dev
```

### 4. Acceder a la aplicacion

Abrir el navegador en: **http://localhost:3000**

## Estructura del Proyecto

```
Sistema de Notas/
├── database/
│   └── schema.sql              # Script SQL completo + datos de prueba
├── backend/
│   ├── package.json            # Dependencias del backend
│   ├── server.js               # Punto de entrada Express
│   ├── config/
│   │   └── db.js               # Configuracion de conexion MySQL
│   └── routes/
│       ├── asignaturas.js      # CRUD asignaturas
│       ├── secciones.js        # CRUD secciones
│       ├── estudiantes.js      # CRUD estudiantes
│       ├── inscripciones.js    # Gestion inscripciones
│       ├── evaluaciones.js     # CRUD evaluaciones + validacion ponderacion
│       ├── notas.js            # CRUD notas + vista planilla
│       └── reportes.js         # Reportes + exportacion Excel/CSV
├── frontend/
│   ├── index.html              # Pagina principal SPA
│   ├── css/
│   │   └── styles.css          # Estilos de la aplicacion
│   └── js/
│       ├── api.js              # Cliente API (fetch)
│       ├── app.js              # Navegacion, modal, toast, dashboard
│       ├── asignaturas.js      # Logica vista asignaturas
│       ├── secciones.js        # Logica vista secciones
│       ├── estudiantes.js      # Logica vista estudiantes
│       ├── seccionDetalle.js   # Vista seccion: inscritos, evaluaciones, planilla
│       ├── evaluaciones.js     # Tipos de evaluacion
│       ├── notas.js            # Configuracion escala de notas
│       └── reportes.js         # Vista reportes y exportacion
├── DOCUMENTACION.md            # Documento de disenio completo
└── README.md                   # Este archivo
```

## Funcionalidades

| Modulo | Descripcion |
|--------|-------------|
| **Dashboard** | Resumen general con acceso rapido a secciones |
| **Asignaturas** | Crear, editar, eliminar asignaturas con codigo y descripcion |
| **Secciones** | Gestionar secciones vinculadas a asignaturas con semestre/anio |
| **Estudiantes** | CRUD de estudiantes con RUT, nombre y email |
| **Vista Seccion** | Gestion completa: inscritos, evaluaciones, planilla de notas |
| **Planilla de Notas** | Tabla editable tipo Excel con calculo automatico de nota final |
| **Detalle Estudiante** | Vista individual con notas, aportes y nota final ponderada |
| **Reportes** | Vista resumen con exportacion a Excel (.xlsx) y CSV (.csv) |

## Reglas de Negocio

- **Escala de notas**: 1.0 a 7.0 (escala chilena)
- **Nota final**: Calculada por ponderacion, redondeada a 1 decimal
- **Ponderacion**: Cada evaluacion tiene un porcentaje > 0
- **Validacion**: La suma de ponderaciones no puede exceder 100%
- **Unicidad**: No se duplican estudiantes en una misma seccion
- **Unicidad**: No se duplican notas por evaluacion/estudiante

## Datos de Prueba

El script SQL incluye datos de prueba con:
- 3 asignaturas
- 4 secciones
- 8 estudiantes
- 12 evaluaciones (6 por seccion activa)
- 60 notas registradas

### Ejemplo de calculo ponderado

Para un estudiante con estas notas en la seccion INF-101-001:

| Evaluacion | Nota | Ponderacion | Aporte |
|------------|------|-------------|--------|
| Control 1 | 6.5 | 10% | 0.65 |
| Prueba 1 | 6.0 | 20% | 1.20 |
| Tarea 1 | 7.0 | 10% | 0.70 |
| Proyecto 1 | 6.3 | 20% | 1.26 |
| Prueba 2 | 5.8 | 20% | 1.16 |
| Examen Final | 6.0 | 20% | 1.20 |
| **Nota Final** | | **100%** | **6.17 → 6.2** |

## API Endpoints

Ver DOCUMENTACION.md para el detalle completo de todos los endpoints.

## Librerias Utilizadas

| Libreria | Uso |
|----------|-----|
| express | Framework web backend |
| mysql2 | Driver MySQL con promesas |
| cors | Habilitar peticiones cross-origin |
| xlsx (SheetJS) | Generacion de archivos Excel |

## Solucion de Problemas

### Error de conexion a MySQL
- Verificar que MySQL este corriendo en XAMPP
- Verificar credenciales en `backend/config/db.js` (por defecto: root, sin password)

### Puerto 3000 en uso
- Cambiar el puerto en `backend/server.js`

### Error al importar SQL
- Asegurarse de que MySQL este activo
- Verificar que no exista ya la base de datos `sistema_notas`
