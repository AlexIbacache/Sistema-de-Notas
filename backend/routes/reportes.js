const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const XLSX = require('xlsx');

router.get('/seccion/:seccionId', async (req, res) => {
    try {
        const [seccionInfo] = await pool.query(`
            SELECT s.*, a.codigo as asignatura_codigo, a.nombre as asignatura_nombre
            FROM secciones s
            JOIN asignaturas a ON s.asignatura_id = a.id
            WHERE s.id = ?
        `, [req.params.seccionId]);
        if (seccionInfo.length === 0) return res.status(404).json({ error: 'Seccion no encontrada' });

        const [evaluaciones] = await pool.query(
            'SELECT id, nombre, tipo, fecha, ponderacion FROM evaluaciones WHERE seccion_id = ? ORDER BY fecha',
            [req.params.seccionId]
        );

        const [estudiantes] = await pool.query(`
            SELECT ins.id as inscripcion_id, e.rut, e.nombre, e.email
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
            if (!notasMap[n.inscripcion_id]) notasMap[n.inscripcion_id] = {};
            notasMap[n.inscripcion_id][n.evaluacion_id] = { nota: parseFloat(n.nota), id: n.id };
        });

        const estudiantesConNotas = estudiantes.map(est => {
            const notasEst = notasMap[est.inscripcion_id] || {};
            let notaPonderada = 0;
            evaluaciones.forEach(ev => {
                if (notasEst[ev.id]) {
                    notaPonderada += notasEst[ev.id].nota * parseFloat(ev.ponderacion) / 100;
                }
            });
            const ponderacionEvaluada = evaluaciones.reduce((sum, ev) => {
                return sum + (notasEst[ev.id] ? parseFloat(ev.ponderacion) : 0);
            }, 0);

            const notasClean = {};
            Object.entries(notasEst).forEach(([evId, entry]) => {
                notasClean[evId] = entry.nota;
            });

            return {
                rut: est.rut,
                nombre: est.nombre,
                email: est.email,
                notas: notasClean,
                nota_final_ponderada: Math.round(notaPonderada * 10) / 10,
                ponderacion_evaluada: ponderacionEvaluada
            };
        });

        res.json({
            seccion: seccionInfo[0],
            evaluaciones,
            estudiantes: estudiantesConNotas,
            ponderacion_total: evaluaciones.reduce((s, e) => s + parseFloat(e.ponderacion), 0)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/seccion/:seccionId/xlsx', async (req, res) => {
    try {
        const [seccionInfo] = await pool.query(`
            SELECT s.codigo, s.nombre, s.semestre, s.anio,
                   a.codigo as asignatura_codigo, a.nombre as asignatura_nombre
            FROM secciones s
            JOIN asignaturas a ON s.asignatura_id = a.id
            WHERE s.id = ?
        `, [req.params.seccionId]);
        if (seccionInfo.length === 0) return res.status(404).json({ error: 'Seccion no encontrada' });

        const [evaluaciones] = await pool.query(
            'SELECT id, nombre, tipo, fecha, ponderacion FROM evaluaciones WHERE seccion_id = ? ORDER BY fecha',
            [req.params.seccionId]
        );

        const [estudiantes] = await pool.query(`
            SELECT ins.id as inscripcion_id, e.rut, e.nombre, e.email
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
            if (!notasMap[n.inscripcion_id]) notasMap[n.inscripcion_id] = {};
            notasMap[n.inscripcion_id][n.evaluacion_id] = { nota: parseFloat(n.nota), id: n.id };
        });

        const info = seccionInfo[0];
        const wb = XLSX.utils.book_new();

        const headerMain = [
            'Sistema de Notas Academicas',
            `${info.asignatura_codigo} - ${info.asignatura_nombre}`,
            `${info.codigo} - ${info.nombre}`,
            `Semestre: ${info.semestre} / ${info.anio}`
        ];

        let headers = ['RUT', 'Nombre'];
        evaluaciones.forEach(ev => {
            headers.push(`${ev.nombre} (${ev.tipo}, ${ev.ponderacion}%)`);
        });
        headers.push('Nota Final Ponderada');
        headers.push('% Evaluado');

        const data = [headerMain, [], headers];

        estudiantes.forEach(est => {
            const notasEst = notasMap[est.inscripcion_id] || {};
            let fila = [est.rut, est.nombre];
            let notaPonderada = 0;
            let ponderacionEval = 0;

            evaluaciones.forEach(ev => {
                const entry = notasEst[ev.id];
                if (entry) {
                    fila.push(entry.nota);
                    notaPonderada += entry.nota * parseFloat(ev.ponderacion) / 100;
                    ponderacionEval += parseFloat(ev.ponderacion);
                } else {
                    fila.push('');
                }
            });

            fila.push(Math.round(notaPonderada * 10) / 10);
            fila.push(ponderacionEval);
            data.push(fila);
        });

        const ponderacionTotal = evaluaciones.reduce((s, e) => s + parseFloat(e.ponderacion), 0);
        data.push([]);
        data.push(['Ponderacion Total', '', ...evaluaciones.map(() => ''), '', `${ponderacionTotal}%`]);

        const ws = XLSX.utils.aoa_to_sheet(data);

        const colWidths = [{ wch: 15 }, { wch: 30 }];
        evaluaciones.forEach(() => colWidths.push({ wch: 18 }));
        colWidths.push({ wch: 15 }, { wch: 12 });
        ws['!cols'] = colWidths;

        XLSX.utils.book_append_sheet(wb, ws, 'Notas');
        const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

        const filename = `Notas_${info.codigo}_${info.semestre}_${info.anio}.xlsx`;
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/seccion/:seccionId/csv', async (req, res) => {
    try {
        const [seccionInfo] = await pool.query(`
            SELECT s.codigo, s.nombre, s.semestre, s.anio,
                   a.codigo as asignatura_codigo, a.nombre as asignatura_nombre
            FROM secciones s
            JOIN asignaturas a ON s.asignatura_id = a.id
            WHERE s.id = ?
        `, [req.params.seccionId]);
        if (seccionInfo.length === 0) return res.status(404).json({ error: 'Seccion no encontrada' });

        const [evaluaciones] = await pool.query(
            'SELECT id, nombre, tipo, fecha, ponderacion FROM evaluaciones WHERE seccion_id = ? ORDER BY fecha',
            [req.params.seccionId]
        );

        const [estudiantes] = await pool.query(`
            SELECT ins.id as inscripcion_id, e.rut, e.nombre, e.email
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
            if (!notasMap[n.inscripcion_id]) notasMap[n.inscripcion_id] = {};
            notasMap[n.inscripcion_id][n.evaluacion_id] = { nota: parseFloat(n.nota), id: n.id };
        });

        const info = seccionInfo[0];
        let csv = '\uFEFF';
        csv += `Sistema de Notas Academicas\n`;
        csv += `${info.asignatura_codigo} - ${info.asignatura_nombre}\n`;
        csv += `${info.codigo} - ${info.nombre}\n`;
        csv += `Semestre: ${info.semestre} / ${info.anio}\n\n`;

        let headers = ['RUT', 'Nombre'];
        evaluaciones.forEach(ev => {
            headers.push(`"${ev.nombre} (${ev.tipo}, ${ev.ponderacion}%)"`);
        });
        headers.push('Nota Final Ponderada');
        headers.push('% Evaluado');
        csv += headers.join(';') + '\n';

        estudiantes.forEach(est => {
            const notasEst = notasMap[est.inscripcion_id] || {};
            let fila = [est.rut, `"${est.nombre}"`];
            let notaPonderada = 0;
            let ponderacionEval = 0;

            evaluaciones.forEach(ev => {
                const entry = notasEst[ev.id];
                if (entry) {
                    fila.push(entry.nota);
                    notaPonderada += entry.nota * parseFloat(ev.ponderacion) / 100;
                    ponderacionEval += parseFloat(ev.ponderacion);
                } else {
                    fila.push('');
                }
            });

            fila.push(Math.round(notaPonderada * 10) / 10);
            fila.push(ponderacionEval);
            csv += fila.join(';') + '\n';
        });

        const ponderacionTotal = evaluaciones.reduce((s, e) => s + parseFloat(e.ponderacion), 0);
        csv += `\nPonderacion Total;;;;;;;;;;;;;;;;;${ponderacionTotal}%\n`;

        const filename = `Notas_${info.codigo}_${info.semestre}_${info.anio}.csv`;
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.send(csv);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
