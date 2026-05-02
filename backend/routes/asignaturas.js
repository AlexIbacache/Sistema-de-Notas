const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM asignaturas ORDER BY codigo');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM asignaturas WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Asignatura no encontrada' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { codigo, nombre, descripcion } = req.body;
        if (!codigo || !nombre) return res.status(400).json({ error: 'Codigo y nombre son obligatorios' });
        const [result] = await pool.query(
            'INSERT INTO asignaturas (codigo, nombre, descripcion) VALUES (?, ?, ?)',
            [codigo, nombre, descripcion || null]
        );
        res.status(201).json({ id: result.insertId, codigo, nombre, descripcion: descripcion || null });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'El codigo de asignatura ya existe' });
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { codigo, nombre, descripcion } = req.body;
        if (!codigo || !nombre) return res.status(400).json({ error: 'Codigo y nombre son obligatorios' });
        const [result] = await pool.query(
            'UPDATE asignaturas SET codigo = ?, nombre = ?, descripcion = ? WHERE id = ?',
            [codigo, nombre, descripcion || null, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Asignatura no encontrada' });
        res.json({ id: parseInt(req.params.id), codigo, nombre, descripcion: descripcion || null });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'El codigo de asignatura ya existe' });
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM asignaturas WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Asignatura no encontrada' });
        res.json({ message: 'Asignatura eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
