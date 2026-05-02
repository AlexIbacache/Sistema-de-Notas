const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM estudiantes ORDER BY nombre');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM estudiantes WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Estudiante no encontrado' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { rut, nombre, email } = req.body;
        if (!rut || !nombre || !email) return res.status(400).json({ error: 'RUT, nombre y email son obligatorios' });
        const [result] = await pool.query(
            'INSERT INTO estudiantes (rut, nombre, email) VALUES (?, ?, ?)',
            [rut, nombre, email]
        );
        res.status(201).json({ id: result.insertId, rut, nombre, email });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'El RUT o email ya existe' });
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { rut, nombre, email } = req.body;
        if (!rut || !nombre || !email) return res.status(400).json({ error: 'RUT, nombre y email son obligatorios' });
        const [result] = await pool.query(
            'UPDATE estudiantes SET rut = ?, nombre = ?, email = ? WHERE id = ?',
            [rut, nombre, email, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Estudiante no encontrado' });
        res.json({ id: parseInt(req.params.id), rut, nombre, email });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'El RUT o email ya existe' });
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM estudiantes WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Estudiante no encontrado' });
        res.json({ message: 'Estudiante eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
