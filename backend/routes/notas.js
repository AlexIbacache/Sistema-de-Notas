const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/evaluacion/:evaluacionId', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT n.id, n.nota, n.evaluacion_id, n.inscripcion_id,
                   e.nombre as estudiante_nombre, e.rut,
                   ev.nombre as evaluacion_nombre, ev.ponderacion
            FROM notas n
            JOIN inscripciones ins ON n.inscripcion_id = ins.id
            JOIN estudiantes e ON ins.estudiante_id = e.id
            JOIN evaluaciones ev ON n.evaluacion_id = ev.id
            WHERE n.evaluacion_id = ?
            ORDER BY e.nombre
        `, [req.params.evaluacionId]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/seccion/:seccionId', async (req, res) => {
    try {
        const [evaluaciones] = await pool.query(
            'SELECT id, nombre, tipo, fecha, ponderacion FROM evaluaciones WHERE seccion_id = ? ORDER BY fecha',
            [req.params.seccionId]
        );

        const [estudiantes] = await pool.query(`
            SELECT ins.id as inscripcion_id, ins.estudiante_id, e.rut, e.nombre, e.email
            FROM inscripciones ins
            JOIN estudiantes e ON ins.estudiante_id = e.id
            WHERE ins.seccion_id = ?
            ORDER BY e.nombre
        `, [req.params.seccionId]);

        const [notasRows] = await pool.query(`
            SELECT n.id, n.evaluacion_id, n.inscripcion_id, n.nota
            FROM notas n
            JOIN inscripciones ins ON n.inscripcion_id = ins.id
            WHERE ins.seccion_id = ?
        `, [req.params.seccionId]);

        const notasMap = {};
        notasRows.forEach(n => {
            const inscKey = String(n.inscripcion_id);
            const evKey = String(n.evaluacion_id);
            if (!notasMap[inscKey]) notasMap[inscKey] = {};
            notasMap[inscKey][evKey] = { nota: parseFloat(n.nota), id: n.id };
        });

        const resultados = estudiantes.map(est => {
            const notasEstudiante = notasMap[String(est.inscripcion_id)] || {};
            let notaPonderada = 0;
            evaluaciones.forEach(ev => {
                const entry = notasEstudiante[String(ev.id)];
                if (entry) {
                    notaPonderada += entry.nota * parseFloat(ev.ponderacion) / 100;
                }
            });
            const ponderacionEvaluada = evaluaciones.reduce((sum, ev) => {
                return sum + (notasEstudiante[String(ev.id)] ? parseFloat(ev.ponderacion) : 0);
            }, 0);

            const notasArr = [];
            Object.entries(notasEstudiante).forEach(([evId, entry]) => {
                notasArr.push({ evaluacion_id: parseInt(evId), nota: entry.nota, id: entry.id });
            });

            const notasClean = {};
            Object.entries(notasEstudiante).forEach(([evId, entry]) => {
                notasClean[evId] = entry.nota;
            });

            return {
                inscripcion_id: est.inscripcion_id,
                estudiante_id: est.estudiante_id,
                rut: est.rut,
                nombre: est.nombre,
                email: est.email,
                notas: notasClean,
                notasArr,
                nota_final_ponderada: Math.round(notaPonderada * 10) / 10,
                ponderacion_evaluada: ponderacionEvaluada
            };
        });

        res.json({ evaluaciones, estudiantes: resultados });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/estudiante/:inscripcionId', async (req, res) => {
    try {
        const [info] = await pool.query(`
            SELECT e.nombre as estudiante_nombre, e.rut, e.email,
                   s.codigo as seccion_codigo, s.nombre as seccion_nombre,
                   a.codigo as asignatura_codigo, a.nombre as asignatura_nombre
            FROM inscripciones ins
            JOIN estudiantes e ON ins.estudiante_id = e.id
            JOIN secciones s ON ins.seccion_id = s.id
            JOIN asignaturas a ON s.asignatura_id = a.id
            WHERE ins.id = ?
        `, [req.params.inscripcionId]);
        if (info.length === 0) return res.status(404).json({ error: 'Inscripcion no encontrada' });

        const [evaluaciones] = await pool.query(`
            SELECT ev.id, ev.nombre, ev.tipo, ev.fecha, ev.ponderacion,
                   n.nota,
                   ROUND(COALESCE(n.nota, 0) * ev.ponderacion / 100, 2) as aporte
            FROM evaluaciones ev
            LEFT JOIN notas n ON n.evaluacion_id = ev.id AND n.inscripcion_id = ?
            WHERE ev.seccion_id = (SELECT seccion_id FROM inscripciones WHERE id = ?)
            ORDER BY ev.fecha
        `, [req.params.inscripcionId, req.params.inscripcionId]);

        let notaFinal = 0;
        let ponderacionEvaluada = 0;
        evaluaciones.forEach(ev => {
            if (ev.nota !== null) {
                notaFinal += parseFloat(ev.aporte);
                ponderacionEvaluada += parseFloat(ev.ponderacion);
            }
        });

        res.json({
            estudiante: info[0],
            evaluaciones,
            nota_final_ponderada: Math.round(notaFinal * 10) / 10,
            ponderacion_evaluada: ponderacionEvaluada,
            ponderacion_restante: 100 - ponderacionEvaluada
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { evaluacion_id, inscripcion_id, nota } = req.body;
        if (!evaluacion_id || !inscripcion_id || nota === undefined || nota === null) {
            return res.status(400).json({ error: 'evaluacion_id, inscripcion_id y nota son obligatorios' });
        }
        const notaNum = parseFloat(nota);
        if (isNaN(notaNum) || notaNum < 1.0 || notaNum > 7.0) {
            return res.status(400).json({ error: 'La nota debe estar entre 1.0 y 7.0' });
        }

        const [evaluacionResult] = await pool.query('SELECT id FROM evaluaciones WHERE id = ?', [evaluacion_id]);
        if (evaluacionResult.length === 0) return res.status(400).json({ error: 'La evaluacion no existe' });
        const [insc] = await pool.query('SELECT id FROM inscripciones WHERE id = ?', [inscripcion_id]);
        if (insc.length === 0) return res.status(400).json({ error: 'La inscripcion no existe' });

        const [existing] = await pool.query(
            'SELECT id FROM notas WHERE evaluacion_id = ? AND inscripcion_id = ?',
            [evaluacion_id, inscripcion_id]
        );
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Ya existe una nota para este estudiante en esta evaluacion. Use PUT para editarla.' });
        }

        const [result] = await pool.query(
            'INSERT INTO notas (evaluacion_id, inscripcion_id, nota) VALUES (?, ?, ?)',
            [evaluacion_id, inscripcion_id, notaNum]
        );
        res.status(201).json({ id: result.insertId, evaluacion_id, inscripcion_id, nota: notaNum });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { nota } = req.body;
        if (nota === undefined || nota === null) return res.status(400).json({ error: 'La nota es obligatoria' });
        const notaNum = parseFloat(nota);
        if (isNaN(notaNum) || notaNum < 1.0 || notaNum > 7.0) {
            return res.status(400).json({ error: 'La nota debe estar entre 1.0 y 7.0' });
        }
        const [result] = await pool.query(
            'UPDATE notas SET nota = ? WHERE id = ?',
            [notaNum, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Nota no encontrada' });
        res.json({ id: parseInt(req.params.id), nota: notaNum });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM notas WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Nota no encontrada' });
        res.json({ message: 'Nota eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
