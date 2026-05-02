const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT s.*, a.codigo as asignatura_codigo, a.nombre as asignatura_nombre
            FROM secciones s
            JOIN asignaturas a ON s.asignatura_id = a.id
            ORDER BY s.codigo
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT s.*, a.codigo as asignatura_codigo, a.nombre as asignatura_nombre
            FROM secciones s
            JOIN asignaturas a ON s.asignatura_id = a.id
            WHERE s.id = ?
        `, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Seccion no encontrada' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/asignatura/:asignaturaId', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT s.*, a.codigo as asignatura_codigo, a.nombre as asignatura_nombre
            FROM secciones s
            JOIN asignaturas a ON s.asignatura_id = a.id
            WHERE s.asignatura_id = ?
            ORDER BY s.codigo
        `, [req.params.asignaturaId]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { asignatura_id, codigo, nombre, semestre, anio } = req.body;
        if (!asignatura_id || !codigo || !nombre || !semestre || !anio) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }
        const [asig] = await pool.query('SELECT id FROM asignaturas WHERE id = ?', [asignatura_id]);
        if (asig.length === 0) return res.status(400).json({ error: 'La asignatura no existe' });
        const [result] = await pool.query(
            'INSERT INTO secciones (asignatura_id, codigo, nombre, semestre, anio) VALUES (?, ?, ?, ?, ?)',
            [asignatura_id, codigo, nombre, semestre, anio]
        );
        res.status(201).json({ id: result.insertId, asignatura_id, codigo, nombre, semestre, anio });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'El codigo de seccion ya existe' });
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { asignatura_id, codigo, nombre, semestre, anio } = req.body;
        if (!asignatura_id || !codigo || !nombre || !semestre || !anio) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }
        const [result] = await pool.query(
            'UPDATE secciones SET asignatura_id = ?, codigo = ?, nombre = ?, semestre = ?, anio = ? WHERE id = ?',
            [asignatura_id, codigo, nombre, semestre, anio, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Seccion no encontrada' });
        res.json({ id: parseInt(req.params.id), asignatura_id, codigo, nombre, semestre, anio });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'El codigo de seccion ya existe' });
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM secciones WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Seccion no encontrada' });
        res.json({ message: 'Seccion eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
