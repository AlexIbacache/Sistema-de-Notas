const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/seccion/:seccionId', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT ins.id, ins.seccion_id, ins.estudiante_id, e.rut, e.nombre, e.email
            FROM inscripciones ins
            JOIN estudiantes e ON ins.estudiante_id = e.id
            WHERE ins.seccion_id = ?
            ORDER BY e.nombre
        `, [req.params.seccionId]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { seccion_id, estudiante_id } = req.body;
        if (!seccion_id || !estudiante_id) return res.status(400).json({ error: 'Seccion y estudiante son obligatorios' });
        const [seccion] = await pool.query('SELECT id FROM secciones WHERE id = ?', [seccion_id]);
        if (seccion.length === 0) return res.status(400).json({ error: 'La seccion no existe' });
        const [est] = await pool.query('SELECT id FROM estudiantes WHERE id = ?', [estudiante_id]);
        if (est.length === 0) return res.status(400).json({ error: 'El estudiante no existe' });
        const [result] = await pool.query(
            'INSERT INTO inscripciones (seccion_id, estudiante_id) VALUES (?, ?)',
            [seccion_id, estudiante_id]
        );
        res.status(201).json({ id: result.insertId, seccion_id, estudiante_id });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'El estudiante ya esta inscrito en esta seccion' });
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM inscripciones WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Inscripcion no encontrada' });
        res.json({ message: 'Inscripcion eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
