const Estudiantes = {
    async cargar() {
        const items = await API.estudiantes.list();
        const tbody = document.getElementById('tabla-estudiantes');
        if (!items.length) {
            tbody.innerHTML = '<tr><td colspan="4" class="empty-state">No hay estudiantes registrados</td></tr>';
            return;
        }
        tbody.innerHTML = items.map(e => `
            <tr>
                <td><code>${e.rut}</code></td>
                <td>${e.nombre}</td>
                <td>${e.email}</td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-primary btn-sm" onclick='Estudiantes.editar(${JSON.stringify(e)})'>Editar</button>
                        <button class="btn btn-danger btn-sm" onclick="Estudiantes.eliminar(${e.id}, '${e.nombre}')">Eliminar</button>
                    </div>
                </td>
            </tr>
        `).join('');
    },

    abrirModal(item = null) {
        const title = item ? 'Editar Estudiante' : 'Nuevo Estudiante';
        Modal.abrir(title, `
            <form onsubmit="Estudiantes.guardar(event, ${item ? item.id : 'null'})">
                <div class="form-group">
                    <label>RUT *</label>
                    <input type="text" id="est-rut" value="${item ? item.rut : ''}" placeholder="20.123.456-7" required>
                </div>
                <div class="form-group">
                    <label>Nombre *</label>
                    <input type="text" id="est-nombre" value="${item ? item.nombre : ''}" required>
                </div>
                <div class="form-group">
                    <label>Email *</label>
                    <input type="email" id="est-email" value="${item ? item.email : ''}" required>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="Modal.cerrar()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Guardar</button>
                </div>
            </form>
        `);
        setTimeout(() => document.getElementById('est-rut').focus(), 100);
    },

    editar(item) {
        this.abrirModal(item);
    },

    async guardar(e, id) {
        e.preventDefault();
        const data = {
            rut: document.getElementById('est-rut').value.trim(),
            nombre: document.getElementById('est-nombre').value.trim(),
            email: document.getElementById('est-email').value.trim()
        };
        try {
            if (id) {
                await API.estudiantes.update(id, data);
                toast('Estudiante actualizado');
            } else {
                await API.estudiantes.create(data);
                toast('Estudiante creado');
            }
            Modal.cerrar();
            this.cargar();
        } catch (err) {
            toast(err.message, 'error');
        }
    },

    async eliminar(id, nombre) {
        if (!confirm(`Eliminar estudiante "${nombre}"?`)) return;
        try {
            await API.estudiantes.delete(id);
            toast('Estudiante eliminado');
            this.cargar();
        } catch (err) {
            toast(err.message, 'error');
        }
    }
};
