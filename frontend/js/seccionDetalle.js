const SeccionDetalle = {
    seccion: null,
    evaluaciones: [],
    inscritos: [],
    planilla: null,
    estudiantesTodos: [],

    async abrirSeccion(id) {
        this.seccion = await API.secciones.get(id);
        this.evaluaciones = await API.evaluaciones.bySeccion(id);
        this.inscritos = await API.inscripciones.bySeccion(id);
        this.planilla = await API.notas.bySeccion(id);
        this.estudiantesTodos = await API.estudiantes.list();

        navegar('seccion-detalle');
        this.render();
    },

    render() {
        const s = this.seccion;
        document.getElementById('breadcrumb-detalle').innerHTML = `
            <a onclick="navegar('asignaturas')">Asignaturas</a>
            <span>&rsaquo;</span>
            <span>${s.codigo} - ${s.nombre}</span>
        `;

        document.getElementById('seccion-info').innerHTML = `
            <div class="card" style="margin-bottom:1rem">
                <div class="detail-grid">
                    <div class="detail-item"><label>Asignatura</label><span>${s.asignatura_codigo} - ${s.asignatura_nombre}</span></div>
                    <div class="detail-item"><label>Seccion</label><span>${s.codigo}</span></div>
                    <div class="detail-item"><label>Semestre</label><span>${s.semestre} / ${s.anio}</span></div>
                    <div class="detail-item"><label>Evaluaciones</label><span>${this.evaluaciones.length}</span></div>
                    <div class="detail-item"><label>Estudiantes</label><span>${this.inscritos.length}</span></div>
                    <div class="detail-item"><label>Ponderacion Total</label><span>${this.evaluaciones.reduce((s,e) => s + parseFloat(e.ponderacion), 0).toFixed(1)}%</span></div>
                </div>
            </div>
        `;

        this.renderInscritos();
        this.renderEvaluaciones();
        this.renderPlanilla();
    },

    renderInscritos() {
        const tbody = document.getElementById('tabla-inscritos');
        if (!this.inscritos.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No hay estudiantes inscritos</td></tr>';
            return;
        }

        const mapaNotas = {};
        if (this.planilla && this.planilla.estudiantes) {
            this.planilla.estudiantes.forEach(e => mapaNotas[e.inscripcion_id] = e);
        }

        tbody.innerHTML = this.inscritos.map(i => {
            const pn = mapaNotas[i.id] || {};
            const notaFinal = pn.nota_final_ponderada;
            const notaHtml = notaFinal !== undefined
                ? `<span class="${notaClass(notaFinal)}">${notaFinal.toFixed(1)}</span>`
                : '<span style="color:#a0aec0">Sin notas</span>';
            return `<tr>
                <td><code>${i.rut}</code></td>
                <td>${i.nombre}</td>
                <td>${i.email}</td>
                <td>${notaHtml}</td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-primary btn-sm" onclick="SeccionDetalle.verEstudiante(${i.id})">Ver Detalle</button>
                        <button class="btn btn-danger btn-sm" onclick="SeccionDetalle.desinscribir(${i.id}, '${i.nombre}')">Quitar</button>
                    </div>
                </td>
            </tr>`;
        }).join('');
    },

    renderEvaluaciones() {
        const tbody = document.getElementById('tabla-evaluaciones');
        if (!this.evaluaciones.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No hay evaluaciones creadas</td></tr>';
            return;
        }
        tbody.innerHTML = this.evaluaciones.map(e => `
            <tr>
                <td>${e.nombre}</td>
                <td>${badgeTipo(e.tipo)}</td>
                <td>${e.fecha}</td>
                <td><strong>${parseFloat(e.ponderacion).toFixed(1)}%</strong></td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-secondary btn-sm" onclick='SeccionDetalle.editarEvaluacion(${JSON.stringify(e).replace(/'/g, "&#39;")})'>Editar</button>
                        <button class="btn btn-danger btn-sm" onclick="SeccionDetalle.eliminarEvaluacion(${e.id}, '${e.nombre}')">Eliminar</button>
                    </div>
                </td>
            </tr>
        `).join('');
    },

    renderPlanilla() {
        const head = document.getElementById('planilla-head');
        const body = document.getElementById('planilla-body');
        const foot = document.getElementById('planilla-foot');

        if (!this.planilla || !this.planilla.evaluaciones.length) {
            head.innerHTML = '';
            body.innerHTML = '<tr><td class="empty-state">Cree evaluaciones para ver la planilla</td></tr>';
            foot.innerHTML = '';
            return;
        }

        let headHtml = '<tr><th>Estudiante</th>';
        this.planilla.evaluaciones.forEach(ev => {
            headHtml += `<th>${ev.nombre}<br><small>${ev.tipo} - ${ev.ponderacion}%</small></th>`;
        });
        headHtml += '<th>Nota Final</th><th>% Evaluado</th></tr>';
        head.innerHTML = headHtml;

        let bodyHtml = '';
        this.planilla.estudiantes.forEach(est => {
            bodyHtml += `<tr><td>${est.nombre}</td>`;
            this.planilla.evaluaciones.forEach(ev => {
                const notasArr = est.notasArr || [];
                const entry = notasArr.find(n => n.evaluacion_id === ev.id);
                const nota = entry ? entry.nota : undefined;
                const notaId = entry ? entry.id : undefined;
                const cls = nota !== undefined ? 'con-nota' : 'sin-nota';
                const valClass = nota !== undefined ? notaClass(parseFloat(nota)) : '';
                bodyHtml += `<td><input type="number" class="nota-input ${cls} ${valClass}" min="1" max="7" step="0.1"
                    data-eval="${ev.id}" data-insc="${est.inscripcion_id}" data-nota-id="${notaId || ''}"
                    value="${nota !== undefined ? nota : ''}"
                    onchange="SeccionDetalle.validarNotaInput(this)"></td>`;
            });
            const nf = est.nota_final_ponderada;
            bodyHtml += `<td><span class="${notaClass(nf)}">${nf !== undefined ? nf.toFixed(1) : '-'}</span></td>`;
            bodyHtml += `<td>${est.ponderacion_evaluada.toFixed(1)}%</td></tr>`;
        });
        body.innerHTML = bodyHtml;

        const totalPond = this.planilla.evaluaciones.reduce((s, e) => s + parseFloat(e.ponderacion), 0);
        foot.innerHTML = `<tr><td><strong>Ponderacion total</strong></td>
            ${this.planilla.evaluaciones.map(e => `<td><strong>${parseFloat(e.ponderacion).toFixed(1)}%</strong></td>`).join('')}
            <td><strong>${totalPond.toFixed(1)}%</strong></td><td></td></tr>`;
    },

    validarNotaInput(input) {
        let val = parseFloat(input.value);
        if (isNaN(val) || input.value === '') {
            input.value = '';
            input.className = input.className.replace(/con-nota|nota-baja|nota-media|nota-alta/g, '').trim() + ' sin-nota';
            return;
        }
        if (val < 1) val = 1;
        if (val > 7) val = 7;
        input.value = val.toFixed(1);
        input.className = input.className.replace('sin-nota', 'con-nota');
        const vc = notaClass(val);
        input.className = input.className.replace(/nota-(baja|media|alta)/, '').trim() + ' ' + vc;
    },

    async guardarTodasNotas() {
        const inputs = document.querySelectorAll('.nota-input');
        const nuevas = [];
        const modificar = [];

        inputs.forEach(inp => {
            const evalId = parseInt(inp.dataset.eval);
            const inscId = parseInt(inp.dataset.insc);
            const notaId = inp.dataset.notaId ? parseInt(inp.dataset.notaId) : null;
            const val = inp.value;

            if (val === '' || val === null || val === undefined) {
                return;
            }

            const notaNum = parseFloat(val);
            if (isNaN(notaNum) || notaNum < 1.0 || notaNum > 7.0) {
                return;
            }

            if (notaId) {
                modificar.push({ id: notaId, nota: notaNum });
            } else {
                nuevas.push({ evaluacion_id: evalId, inscripcion_id: inscId, nota: notaNum });
            }
        });

        if (!nuevas.length && !modificar.length) {
            toast('No hay cambios en las notas');
            return;
        }

        let exitos = 0;
        let fallos = 0;
        let errores = [];

        for (const item of nuevas) {
            try {
                await API.notas.create(item);
                exitos++;
            } catch (err) {
                fallos++;
                errores.push(err.message);
            }
        }

        for (const item of modificar) {
            try {
                await API.notas.update(item.id, { nota: item.nota });
                exitos++;
            } catch (err) {
                fallos++;
                errores.push(err.message);
            }
        }

        await this.cargarPlanilla();

        if (fallos === 0) {
            toast(`${exitos} notas guardadas correctamente`);
        } else {
            toast(`${exitos} guardadas, ${fallos} error(es): ${errores[0]}`, 'error');
        }
    },

    async cargarPlanilla() {
        this.planilla = await API.notas.bySeccion(this.seccion.id);
        this.renderPlanilla();
        this.renderInscritos();
    },

    inscribirEstudiante() {
        const disponibles = this.estudiantesTodos.filter(
            e => !this.inscritos.find(i => i.estudiante_id === e.id)
        );
        if (!disponibles.length) {
            toast('No hay estudiantes disponibles para inscribir', 'error');
            return;
        }
        const opts = disponibles.map(e => `<option value="${e.id}">${e.rut} - ${e.nombre}</option>`).join('');
        Modal.abrir('Inscribir Estudiante', `
            <form onsubmit="SeccionDetalle.guardarInscripcion(event)">
                <div class="form-group">
                    <label>Estudiante</label>
                    <select id="insc-estudiante" required>${opts}</select>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="Modal.cerrar()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Inscribir</button>
                </div>
            </form>
        `);
    },

    async guardarInscripcion(e) {
        e.preventDefault();
        try {
            await API.inscripciones.create({
                seccion_id: this.seccion.id,
                estudiante_id: parseInt(document.getElementById('insc-estudiante').value)
            });
            toast('Estudiante inscrito');
            Modal.cerrar();
            this.inscritos = await API.inscripciones.bySeccion(this.seccion.id);
        this.planilla = await API.notas.bySeccion(this.seccion.id);
        this.renderInscritos();
        this.renderPlanilla();
        } catch (err) {
            toast(err.message, 'error');
        }
    },

    async desinscribir(id, nombre) {
        if (!confirm(`Quitar a "${nombre}" de esta seccion? Se perderan sus notas.`)) return;
        try {
            await API.inscripciones.delete(id);
            toast('Estudiante removido');
            this.inscritos = await API.inscripciones.bySeccion(this.seccion.id);
        this.planilla = await API.notas.bySeccion(this.seccion.id);
        this.renderInscritos();
        this.renderPlanilla();
        } catch (err) {
            toast(err.message, 'error');
        }
    },

    abrirModalEvaluacion(item = null) {
        const title = item ? 'Editar Evaluacion' : 'Nueva Evaluacion';
        const tipos = ['Prueba','Tarea','Examen','Presentacion','Taller','Control','Proyecto','Laboratorio'];
        const tipoOpts = tipos.map(t => `<option value="${t}" ${item && item.tipo === t ? 'selected' : ''}>${t}</option>`).join('');

        let pondInfo = '';
        if (!item) {
            const total = this.evaluaciones.reduce((s, e) => s + parseFloat(e.ponderacion), 0);
            pondInfo = `<div class="alert alert-info">Ponderacion acumulada: ${total.toFixed(1)}%. Disponible: ${(100 - total).toFixed(1)}%</div>`;
        }

        Modal.abrir(title, `
            ${pondInfo}
            <form onsubmit="SeccionDetalle.guardarEvaluacion(event, ${item ? item.id : 'null'})">
                <div class="form-group">
                    <label>Nombre *</label>
                    <input type="text" id="eval-nombre" value="${item ? item.nombre : ''}" required>
                </div>
                <div class="form-group">
                    <label>Tipo *</label>
                    <select id="eval-tipo" required>${tipoOpts}</select>
                </div>
                <div class="form-group">
                    <label>Fecha *</label>
                    <input type="date" id="eval-fecha" value="${item ? item.fecha : ''}" required>
                </div>
                <div class="form-group">
                    <label>Ponderacion (%) *</label>
                    <input type="number" id="eval-ponderacion" value="${item ? item.ponderacion : ''}" min="0.1" max="100" step="0.1" required>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="Modal.cerrar()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Guardar</button>
                </div>
            </form>
        `);
    },

    editarEvaluacion(item) {
        this.abrirModalEvaluacion(item);
    },

    async guardarEvaluacion(e, id) {
        e.preventDefault();
        const data = {
            seccion_id: this.seccion.id,
            nombre: document.getElementById('eval-nombre').value.trim(),
            tipo: document.getElementById('eval-tipo').value,
            fecha: document.getElementById('eval-fecha').value,
            ponderacion: parseFloat(document.getElementById('eval-ponderacion').value)
        };
        try {
            if (id) {
                await API.evaluaciones.update(id, data);
                toast('Evaluacion actualizada');
            } else {
                await API.evaluaciones.create(data);
                toast('Evaluacion creada');
            }
            Modal.cerrar();
            this.evaluaciones = await API.evaluaciones.bySeccion(this.seccion.id);
            this.planilla = await API.notas.bySeccion(this.seccion.id);
            this.renderEvaluaciones();
            this.renderPlanilla();
            this.render();
        } catch (err) {
            toast(err.message, 'error');
        }
    },

    async eliminarEvaluacion(id, nombre) {
        if (!confirm(`Eliminar "${nombre}"? Se perderan todas las notas asociadas.`)) return;
        try {
            await API.evaluaciones.delete(id);
            toast('Evaluacion eliminada');
            this.evaluaciones = await API.evaluaciones.bySeccion(this.seccion.id);
            this.planilla = await API.notas.bySeccion(this.seccion.id);
            this.renderEvaluaciones();
            this.renderPlanilla();
            this.render();
        } catch (err) {
            toast(err.message, 'error');
        }
    },

    async verEstudiante(inscripcionId) {
        const datos = await API.notas.byEstudiante(inscripcionId);
        navegar('estudiante-detalle');

        const est = datos.estudiante;
        document.getElementById('breadcrumb-estudiante').innerHTML = `
            <a onclick="navegar('asignaturas')">Asignaturas</a>
            <span>&rsaquo;</span>
            <a onclick="SeccionDetalle.abrirSeccion(${this.seccion.id})">${this.seccion.codigo}</a>
            <span>&rsaquo;</span>
            <span>${est.estudiante_nombre}</span>
        `;

        document.getElementById('estudiante-info').innerHTML = `
            <div class="card" style="margin-bottom:1rem">
                <div class="detail-grid">
                    <div class="detail-item"><label>Estudiante</label><span>${est.estudiante_nombre}</span></div>
                    <div class="detail-item"><label>RUT</label><span>${est.rut}</span></div>
                    <div class="detail-item"><label>Asignatura</label><span>${est.asignatura_codigo} - ${est.asignatura_nombre}</span></div>
                    <div class="detail-item"><label>Seccion</label><span>${est.seccion_codigo}</span></div>
                </div>
            </div>
        `;

        let html = `<div class="card"><div class="card-header"><h3>Detalle de Notas</h3></div>
            <div class="table-scroll"><table><thead><tr>
                <th>Evaluacion</th><th>Tipo</th><th>Fecha</th><th>Ponderacion</th><th>Nota</th><th>Aporte</th>
            </tr></thead><tbody>`;

        datos.evaluaciones.forEach(ev => {
            const nota = ev.nota !== null ? parseFloat(ev.nota) : null;
            const aporte = nota !== null ? parseFloat(ev.aporte) : null;
            html += `<tr>
                <td>${ev.nombre}</td>
                <td>${badgeTipo(ev.tipo)}</td>
                <td>${ev.fecha}</td>
                <td>${parseFloat(ev.ponderacion).toFixed(1)}%</td>
                <td><span class="${nota !== null ? notaClass(nota) : ''}">${nota !== null ? nota.toFixed(1) : '-'}</span></td>
                <td>${aporte !== null ? aporte.toFixed(2) : '-'}</td>
            </tr>`;
        });

        html += `</tbody></table></div>
            <div class="stats-grid" style="margin-top:1rem">
                <div class="stat-card">
                    <h4>Nota Final Ponderada</h4>
                    <div class="value ${notaClass(datos.nota_final_ponderada)}">${datos.nota_final_ponderada.toFixed(1)}</div>
                </div>
                <div class="stat-card" style="border-left-color:#38a169">
                    <h4>% Evaluado</h4>
                    <div class="value">${datos.ponderacion_evaluada.toFixed(1)}%</div>
                </div>
                <div class="stat-card" style="border-left-color:#d69e2e">
                    <h4>% Restante</h4>
                    <div class="value">${datos.ponderacion_restante.toFixed(1)}%</div>
                </div>
            </div>
        </div>`;

        document.getElementById('estudiante-notas').innerHTML = html;
    }
};
