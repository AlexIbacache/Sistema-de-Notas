const API = {
    async get(url) {
        const res = await fetch(url);
        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: 'Error de servidor' }));
            throw new Error(err.error || 'Error de conexion');
        }
        return res.json();
    },

    async post(url, data) {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: 'Error de servidor' }));
            throw new Error(err.error || 'Error de conexion');
        }
        return res.json();
    },

    async put(url, data) {
        const res = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: 'Error de servidor' }));
            throw new Error(err.error || 'Error de conexion');
        }
        return res.json();
    },

    async del(url) {
        const res = await fetch(url, { method: 'DELETE' });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: 'Error de servidor' }));
            throw new Error(err.error || 'Error de conexion');
        }
        return res.json();
    },

    asignaturas: {
        list: () => API.get('/api/asignaturas'),
        get: id => API.get(`/api/asignaturas/${id}`),
        create: data => API.post('/api/asignaturas', data),
        update: (id, data) => API.put(`/api/asignaturas/${id}`, data),
        delete: id => API.del(`/api/asignaturas/${id}`)
    },

    secciones: {
        list: () => API.get('/api/secciones'),
        get: id => API.get(`/api/secciones/${id}`),
        byAsignatura: id => API.get(`/api/secciones/asignatura/${id}`),
        create: data => API.post('/api/secciones', data),
        update: (id, data) => API.put(`/api/secciones/${id}`, data),
        delete: id => API.del(`/api/secciones/${id}`)
    },

    estudiantes: {
        list: () => API.get('/api/estudiantes'),
        get: id => API.get(`/api/estudiantes/${id}`),
        create: data => API.post('/api/estudiantes', data),
        update: (id, data) => API.put(`/api/estudiantes/${id}`, data),
        delete: id => API.del(`/api/estudiantes/${id}`)
    },

    inscripciones: {
        bySeccion: id => API.get(`/api/inscripciones/seccion/${id}`),
        create: data => API.post('/api/inscripciones', data),
        delete: id => API.del(`/api/inscripciones/${id}`)
    },

    evaluaciones: {
        bySeccion: id => API.get(`/api/evaluaciones/seccion/${id}`),
        ponderacionAcumulada: id => API.get(`/api/evaluaciones/seccion/${id}/ponderacion-acumulada`),
        create: data => API.post('/api/evaluaciones', data),
        update: (id, data) => API.put(`/api/evaluaciones/${id}`, data),
        delete: id => API.del(`/api/evaluaciones/${id}`)
    },

    notas: {
        bySeccion: id => API.get(`/api/notas/seccion/${id}`),
        byEstudiante: id => API.get(`/api/notas/estudiante/${id}`),
        create: data => API.post('/api/notas', data),
        update: (id, data) => API.put(`/api/notas/${id}`, data),
        delete: id => API.del(`/api/notas/${id}`)
    },

    reportes: {
        bySeccion: id => API.get(`/api/reportes/seccion/${id}`),
        downloadXlsx: id => window.location.href = `/api/reportes/seccion/${id}/xlsx`,
        downloadCsv: id => window.location.href = `/api/reportes/seccion/${id}/csv`
    }
};
