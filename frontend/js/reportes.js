const Reportes = {
    secciones: [],

    async init() {
        this.secciones = await API.secciones.list();
        const sel = document.getElementById('reporte-seccion');
        sel.innerHTML = '<option value="">-- Seleccione una seccion --</option>' +
            this.secciones.map(s => `<option value="${s.id}">${s.codigo} - ${s.nombre}</option>`).join('');
    },

    async cargar() {
        const sel = document.getElementById('reporte-seccion');
        const contenido = document.getElementById('reporte-contenido');

        if (!sel.value) {
            contenido.innerHTML = '<p class="empty-state">Seleccione una seccion para ver el reporte</p>';
            return;
        }

        const data = await API.reportes.bySeccion(sel.value);
        const sec = data.seccion;

        let html = `
            <div class="detail-grid" style="margin-bottom:1rem">
                <div class="detail-item"><label>Asignatura</label><span>${sec.asignatura_codigo} - ${sec.asignatura_nombre}</span></div>
                <div class="detail-item"><label>Seccion</label><span>${sec.codigo}</span></div>
                <div class="detail-item"><label>Semestre</label><span>${sec.semestre} / ${sec.anio}</span></div>
                <div class="detail-item"><label>Estudiantes</label><span>${data.estudiantes.length}</span></div>
            </div>

            <div class="btn-group" style="margin-bottom:1rem">
                <button class="btn btn-success" onclick="Reportes.exportarXlsx(${sec.id})">Exportar Excel (.xlsx)</button>
                <button class="btn btn-secondary" onclick="Reportes.exportarCsv(${sec.id})">Exportar CSV (.csv)</button>
            </div>
        `;

        if (data.evaluaciones.length) {
            html += `<div class="alert alert-info"><strong>Ponderacion total:</strong> ${data.ponderacion_total.toFixed(1)}%</div>`;
        }

        if (!data.estudiantes.length) {
            html += '<p class="empty-state">No hay estudiantes inscritos en esta seccion</p>';
        } else {
            html += `<div class="table-scroll"><table><thead><tr>
                <th>#</th><th>RUT</th><th>Nombre</th>`;

            data.evaluaciones.forEach(ev => {
                html += `<th>${ev.nombre}<br><small>${ev.tipo} (${ev.ponderacion}%)</small></th>`;
            });

            html += `<th>Nota Final</th><th>% Eval.</th></tr></thead><tbody>`;

            data.estudiantes.forEach((est, idx) => {
                html += `<tr><td>${idx + 1}</td><td><code>${est.rut}</code></td><td>${est.nombre}</td>`;
                data.evaluaciones.forEach(ev => {
                    const nota = est.notas[ev.id];
                    html += `<td class="${nota !== undefined ? notaClass(parseFloat(nota)) : ''}">${nota !== undefined ? parseFloat(nota).toFixed(1) : '-'}</td>`;
                });
                html += `<td><strong class="${notaClass(est.nota_final_ponderada)}">${est.nota_final_ponderada.toFixed(1)}</strong></td>`;
                html += `<td>${est.ponderacion_evaluada.toFixed(1)}%</td></tr>`;
            });

            html += '</tbody></table></div>';
        }

        contenido.innerHTML = html;
    },

    exportarXlsx(seccionId) {
        API.reportes.downloadXlsx(seccionId);
    },

    exportarCsv(seccionId) {
        API.reportes.downloadCsv(seccionId);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('[data-view="reportes"]').addEventListener('click', () => Reportes.init(), { once: true });
});
