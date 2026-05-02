const Asignaturas = {
    asignaturas: [],
    secciones: [],

    async cargar() {
        this.asignaturas = await API.asignaturas.list();
        this.secciones = await API.secciones.list();
        this.render();
    },

    render() {
        const container = document.getElementById('asignaturas-container');
        if (!this.asignaturas.length) {
            container.innerHTML = '<p class="empty-state">No hay asignaturas registradas. Comience creando una.</p>';
            return;
        }

        let html = '';
        for (const a of this.asignaturas) {
            const secs = this.secciones.filter(s => s.asignatura_id === a.id);
            html += `
            <div class="asignatura-block" style="border:1px solid #e2e8f0;border-radius:8px;margin-bottom:1rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;padding:1rem;background:#f7fafc;border-radius:8px 8px 0 0;flex-wrap:wrap;gap:0.5rem;">
                    <div>
                        <h3 style="color:#1a365d;font-size:1.05rem;">${a.codigo} — ${a.nombre}</h3>
                        ${a.descripcion ? `<p style="color:#718096;font-size:0.82rem;margin-top:0.15rem;">${a.descripcion}</p>` : ''}
                    </div>
                    <div class="btn-group">
                        <button class="btn btn-primary btn-sm" onclick="Asignaturas.agregarSeccion(${a.id})">+ Seccion</button>
                        <button class="btn btn-secondary btn-sm" onclick='Asignaturas.editar(${JSON.stringify(a).replace(/'/g, "&#39;")})'>Editar</button>
                        <button class="btn btn-danger btn-sm" onclick="Asignaturas.eliminar(${a.id}, '${a.nombre}')">Eliminar</button>
                    </div>
                </div>
            `;

            if (secs.length) {
                html += `<table style="margin:0;"><thead><tr>
                    <th style="width:22%">Codigo Seccion</th>
                    <th style="width:30%">Nombre</th>
                    <th style="width:15%">Semestre</th>
                    <th style="width:12%">Anio</th>
                    <th style="width:21%">Acciones</th>
                </tr></thead><tbody>`;

                secs.forEach(s => {
                    html += `<tr>
                        <td><code>${s.codigo}</code></td>
                        <td>${s.nombre}</td>
                        <td>Semestre ${s.semestre}</td>
                        <td>${s.anio}</td>
                        <td>
                            <div class="btn-group">
                                <button class="btn btn-primary btn-sm" onclick="SeccionDetalle.abrirSeccion(${s.id})">Abrir Seccion</button>
                                <button class="btn btn-danger btn-sm" onclick="Asignaturas.eliminarSeccion(${s.id}, '${s.codigo}')">Eliminar</button>
                            </div>
                        </td>
                    </tr>`;
                });

                html += '</tbody></table>';
            } else {
                html += `<div style="padding:0.75rem 1rem;color:#a0aec0;font-size:0.85rem;border-top:1px solid #e2e8f0;">Sin secciones registradas</div>`;
            }

            html += '</div>';
        }

        container.innerHTML = html;
    },

    abrirModal(item = null) {
        const title = item ? 'Editar Asignatura' : 'Nueva Asignatura';
        Modal.abrir(title, `
            <form onsubmit="Asignaturas.guardar(event, ${item ? item.id : 'null'})">
                <div class="form-group">
                    <label>Codigo *</label>
                    <input type="text" id="asig-codigo" value="${item ? item.codigo : ''}" placeholder="Ej: INF-101" required>
                </div>
                <div class="form-group">
                    <label>Nombre *</label>
                    <input type="text" id="asig-nombre" value="${item ? item.nombre : ''}" placeholder="Ej: Introduccion a la Programacion" required>
                </div>
                <div class="form-group">
                    <label>Descripcion</label>
                    <textarea id="asig-descripcion">${item ? item.descripcion || '' : ''}</textarea>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="Modal.cerrar()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Guardar</button>
                </div>
            </form>
        `);
        setTimeout(() => document.getElementById('asig-codigo').focus(), 100);
    },

    editar(item) {
        this.abrirModal(item);
    },

    async guardar(e, id) {
        e.preventDefault();
        const data = {
            codigo: document.getElementById('asig-codigo').value.trim(),
            nombre: document.getElementById('asig-nombre').value.trim(),
            descripcion: document.getElementById('asig-descripcion').value.trim()
        };
        try {
            if (id) {
                await API.asignaturas.update(id, data);
                toast('Asignatura actualizada');
            } else {
                await API.asignaturas.create(data);
                toast('Asignatura creada');
            }
            Modal.cerrar();
            this.cargar();
        } catch (err) {
            toast(err.message, 'error');
        }
    },

    async eliminar(id, nombre) {
        if (!confirm(`Eliminar "${nombre}"? Se eliminaran tambien sus secciones y datos asociados.`)) return;
        try {
            await API.asignaturas.delete(id);
            toast('Asignatura eliminada');
            this.cargar();
        } catch (err) {
            toast(err.message, 'error');
        }
    },

    agregarSeccion(asignaturaId) {
        const asig = this.asignaturas.find(a => a.id === asignaturaId);
        if (!asig) return;

        const secs = this.secciones.filter(s => s.asignatura_id === asignaturaId);
        const numSeccion = secs.length + 1;
        const numStr = String(numSeccion).padStart(3, '0');

        Modal.abrir('Nueva Seccion', `
            <div class="alert alert-info" style="margin-bottom:1rem;">
                <strong>${asig.codigo} — ${asig.nombre}</strong>
            </div>
            <form onsubmit="Asignaturas.guardarSeccion(event, ${asignaturaId})">
                <div class="form-group">
                    <label>Codigo de Seccion *</label>
                    <input type="text" id="sec-codigo" value="${asig.codigo}-${numStr}" placeholder="Ej: INF-101-001" required>
                    <small style="color:#718096;font-size:0.78rem;">Modifique el numero para diferenciar secciones</small>
                </div>
                <div class="form-group">
                    <label>Nombre *</label>
                    <input type="text" id="sec-nombre" value="${asig.nombre} - Seccion ${numStr}" required>
                    <small style="color:#718096;font-size:0.78rem;">Se completa automaticamente con el nombre de la asignatura</small>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
                    <div class="form-group">
                        <label>Semestre *</label>
                        <select id="sec-semestre" required>
                            <option value="1">Semestre 1</option>
                            <option value="2">Semestre 2</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Anio *</label>
                        <input type="number" id="sec-anio" value="${new Date().getFullYear()}" min="2020" max="2030" required>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="Modal.cerrar()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Guardar Seccion</button>
                </div>
            </form>
        `);
        setTimeout(() => {
            const input = document.getElementById('sec-codigo');
            input.focus();
            const dashIdx = input.value.lastIndexOf('-');
            if (dashIdx > -1) input.setSelectionRange(dashIdx + 1, input.value.length);
        }, 100);
    },

    async guardarSeccion(e, asignaturaId) {
        e.preventDefault();
        const data = {
            asignatura_id: asignaturaId,
            codigo: document.getElementById('sec-codigo').value.trim(),
            nombre: document.getElementById('sec-nombre').value.trim(),
            semestre: document.getElementById('sec-semestre').value,
            anio: parseInt(document.getElementById('sec-anio').value)
        };
        try {
            await API.secciones.create(data);
            toast('Seccion creada');
            Modal.cerrar();
            this.cargar();
        } catch (err) {
            toast(err.message, 'error');
        }
    },

    async eliminarSeccion(id, codigo) {
        if (!confirm(`Eliminar seccion "${codigo}"? Se eliminaran inscripciones, evaluaciones y notas asociadas.`)) return;
        try {
            await API.secciones.delete(id);
            toast('Seccion eliminada');
            this.cargar();
        } catch (err) {
            toast(err.message, 'error');
        }
    }
};
