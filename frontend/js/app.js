const Modal = {
    abrir(title, bodyHtml) {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalBody').innerHTML = bodyHtml;
        document.getElementById('modalOverlay').classList.add('active');
    },
    cerrar() {
        document.getElementById('modalOverlay').classList.remove('active');
    }
};

function toast(msg, type = 'success') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = `toast ${type} show`;
    setTimeout(() => t.classList.remove('show'), 3000);
}

function notaClass(nota) {
    if (nota === null || nota === undefined) return '';
    if (nota < 4.0) return 'nota-baja';
    if (nota < 5.5) return 'nota-media';
    return 'nota-alta';
}

function badgeTipo(tipo) {
    const map = {
        'Prueba': 'badge-blue', 'Tarea': 'badge-green', 'Examen': 'badge-red',
        'Presentacion': 'badge-purple', 'Taller': 'badge-yellow', 'Control': 'badge-gray',
        'Proyecto': 'badge-blue', 'Laboratorio': 'badge-green'
    };
    return `<span class="badge ${map[tipo] || 'badge-gray'}">${tipo}</span>`;
}

function navegar(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav button').forEach(b => b.classList.remove('active'));
    const target = document.getElementById(`view-${view}`);
    if (target) target.classList.add('active');
    const btn = document.querySelector(`.nav button[data-view="${view}"]`);
    if (btn) btn.classList.add('active');

    if (view === 'dashboard') Dashboard.cargar();
    if (view === 'asignaturas') Asignaturas.cargar();
    if (view === 'estudiantes') Estudiantes.cargar();
    if (view === 'reportes') Reportes.init();
}

document.querySelectorAll('.nav button').forEach(btn => {
    btn.addEventListener('click', () => navegar(btn.dataset.view));
});

document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target.id === 'modalOverlay') Modal.cerrar();
});

document.addEventListener('DOMContentLoaded', async () => {
    try {
        await Dashboard.cargar();
    } catch (err) {
        document.getElementById('dashboard-content').innerHTML =
            `<div class="alert alert-danger">Error de conexion con el servidor. Verifique que el backend este corriendo.</div>`;
    }
});

const Dashboard = {
    async cargar() {
        const [asignaturas, secciones, estudiantes] = await Promise.all([
            API.asignaturas.list(),
            API.secciones.list(),
            API.estudiantes.list()
        ]);

        document.getElementById('dashboard-stats').innerHTML = `
            <div class="stat-card">
                <h4>Asignaturas</h4>
                <div class="value">${asignaturas.length}</div>
            </div>
            <div class="stat-card" style="border-left-color:#38a169">
                <h4>Secciones</h4>
                <div class="value">${secciones.length}</div>
            </div>
            <div class="stat-card" style="border-left-color:#805ad5">
                <h4>Estudiantes</h4>
                <div class="value">${estudiantes.length}</div>
            </div>
        `;

        let html = '<table><thead><tr><th>Asignatura</th><th>Codigo</th><th>Secciones</th><th>Acciones</th></tr></thead><tbody>';
        for (const a of asignaturas) {
            const secs = secciones.filter(s => s.asignatura_id === a.id);
            html += `<tr>
                <td>${a.nombre}</td>
                <td><code>${a.codigo}</code></td>
                <td>${secs.length}</td>
                <td>
                    <div class="btn-group">
                        ${secs.map(s => `<button class="btn btn-primary btn-sm" onclick="SeccionDetalle.abrirSeccion(${s.id})">${s.codigo}</button>`).join('')}
                    </div>
                </td>
            </tr>`;
        }
        html += '</tbody></table>';
        document.getElementById('dashboard-content').innerHTML = asignaturas.length ? html : '<p class="empty-state">No hay asignaturas registradas. Comience creando una.</p>';
    }
};
