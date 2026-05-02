const express = require('express');
const router = express.Router();
const pool = require('../config/db');

const TIPOS_VALIDOS = ['Prueba','Tarea','Examen','Presentacion','Taller','Control','Proyecto','Laboratorio'];

router.get('/seccion/:seccionId', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM evaluaciones WHERE seccion_id = ? ORDER BY fecha',
            [req.params.seccionId]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/seccion/:seccionId/ponderacion-acumulada', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT COALESCE(SUM(ponderacion), 0) as total FROM evaluaciones WHERE seccion_id = ?',
            [req.params.seccionId]
        );
        res.json({ ponderacion_acumulada: parseFloat(rows[0].total) });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { seccion_id, nombre, tipo, fecha, ponderacion } = req.body;
        if (!seccion_id || !nombre || !tipo || !fecha || ponderacion === undefined) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }
        if (!TIPOS_VALIDOS.includes(tipo)) {
            return res.status(400).json({ error: 'Tipo de evaluacion no valido' });
        }
        const ponderacionNum = parseFloat(ponderacion);
        if (ponderacionNum <= 0) return res.status(400).json({ error: 'La ponderacion debe ser mayor a 0' });

        const [seccion] = await pool.query('SELECT id FROM secciones WHERE id = ?', [seccion_id]);
        if (seccion.length === 0) return res.status(400).json({ error: 'La seccion no existe' });

        const [rows] = await pool.query(
            'SELECT COALESCE(SUM(ponderacion), 0) as total FROM evaluaciones WHERE seccion_id = ?',
            [seccion_id]
        );
        const actual = parseFloat(rows[0].total);
        if (actual + ponderacionNum > 100) {
            return res.status(400).json({
                error: `La ponderacion excede el 100%. Acumulado actual: ${actual}%, disponible: ${(100 - actual).toFixed(2)}%`
            });
        }

        const [result] = await pool.query(
            'INSERT INTO evaluaciones (seccion_id, nombre, tipo, fecha, ponderacion) VALUES (?, ?, ?, ?, ?)',
            [seccion_id, nombre, tipo, fecha, ponderacionNum]
        );
        res.status(201).json({ id: result.insertId, seccion_id, nombre, tipo, fecha, ponderacion: ponderacionNum });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { seccion_id, nombre, tipo, fecha, ponderacion } = req.body;
        if (!seccion_id || !nombre || !tipo || !fecha || ponderacion === undefined) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }
        if (!TIPOS_VALIDOS.includes(tipo)) {
            return res.status(400).json({ error: 'Tipo de evaluacion no valido' });
        }
        const ponderacionNum = parseFloat(ponderacion);
        if (ponderacionNum <= 0) return res.status(400).json({ error: 'La ponderacion debe ser mayor a 0' });

        const [actual] = await pool.query('SELECT ponderacion FROM evaluaciones WHERE id = ?', [req.params.id]);
        if (actual.length === 0) return res.status(404).json({ error: 'Evaluacion no encontrada' });

        const [rows] = await pool.query(
            'SELECT COALESCE(SUM(ponderacion), 0) as total FROM evaluaciones WHERE seccion_id = ? AND id != ?',
            [seccion_id, req.params.id]
        );
        const sinEsta = parseFloat(rows[0].total);
        if (sinEsta + ponderacionNum > 100) {
            return res.status(400).json({
                error: `La ponderacion excede el 100%. Acumulado sin esta evaluacion: ${sinEsta}%, disponible: ${(100 - sinEsta).toFixed(2)}%`
            });
        }

        await pool.query(
            'UPDATE evaluaciones SET seccion_id = ?, nombre = ?, tipo = ?, fecha = ?, ponderacion = ? WHERE id = ?',
            [seccion_id, nombre, tipo, fecha, ponderacionNum, req.params.id]
        );
        res.json({ id: parseInt(req.params.id), seccion_id, nombre, tipo, fecha, ponderacion: ponderacionNum });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM evaluaciones WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Evaluacion no encontrada' });
        res.json({ message: 'Evaluacion eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
