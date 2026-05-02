const express = require('express');
const cors = require('cors');
const path = require('path');

const asignaturasRoutes = require('./routes/asignaturas');
const seccionesRoutes = require('./routes/secciones');
const estudiantesRoutes = require('./routes/estudiantes');
const inscripcionesRoutes = require('./routes/inscripciones');
const evaluacionesRoutes = require('./routes/evaluaciones');
const notasRoutes = require('./routes/notas');
const reportesRoutes = require('./routes/reportes');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use('/api/asignaturas', asignaturasRoutes);
app.use('/api/secciones', seccionesRoutes);
app.use('/api/estudiantes', estudiantesRoutes);
app.use('/api/inscripciones', inscripcionesRoutes);
app.use('/api/evaluaciones', evaluacionesRoutes);
app.use('/api/notas', notasRoutes);
app.use('/api/reportes', reportesRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Sistema de Notas Academica corriendo en http://localhost:${PORT}`);
});
