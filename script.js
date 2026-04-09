class GimnasioApp {
    constructor() {
        this.alumnos = [];
        this.clases = [];
        this.asignaciones = [];
        this.pagos = [];
        this.init();
    }

    init() {
        this.cargarDatos();
        this.renderizarTablas();
        this.configurarEventListeners();
    }

    cargarDatos() {
        const datosAlumnos = localStorage.getItem('alumnos');
        const datosClases = localStorage.getItem('clases');
        const datosAsignaciones = localStorage.getItem('asignaciones');
        const datosPagos = localStorage.getItem('pagos');

        if (datosAlumnos) this.alumnos = JSON.parse(datosAlumnos);
        if (datosClases) this.clases = JSON.parse(datosClases);
        if (datosAsignaciones) this.asignaciones = JSON.parse(datosAsignaciones);
        if (datosPagos) this.pagos = JSON.parse(datosPagos);
    }

    guardarDatos() {
        localStorage.setItem('alumnos', JSON.stringify(this.alumnos));
        localStorage.setItem('clases', JSON.stringify(this.clases));
        localStorage.setItem('asignaciones', JSON.stringify(this.asignaciones));
        localStorage.setItem('pagos', JSON.stringify(this.pagos));
    }

    generarId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Alumnos
    agregarAlumno(alumno) {
        alumno.id = this.generarId();
        this.alumnos.push(alumno);
        this.guardarDatos();
        this.renderizarAlumnos();
        this.actualizarSelects();
    }

    eliminarAlumno(id) {
        this.alumnos = this.alumnos.filter(a => a.id !== id);
        this.asignaciones = this.asignaciones.filter(a => a.alumnoId !== id);
        this.pagos = this.pagos.filter(p => p.alumnoId !== id);
        this.guardarDatos();
        this.renderizarTablas();
        this.actualizarSelects();
    }

    // Clases
    agregarClase(clase) {
        clase.id = this.generarId();
        this.clases.push(clase);
        this.guardarDatos();
        this.renderizarClases();
        this.actualizarSelects();
    }

    eliminarClase(id) {
        this.clases = this.clases.filter(c => c.id !== id);
        this.asignaciones = this.asignaciones.filter(a => a.claseId !== id);
        this.pagos = this.pagos.filter(p => p.claseId !== id);
        this.guardarDatos();
        this.renderizarTablas();
        this.actualizarSelects();
    }

    // Asignaciones
    agregarAsignacion(asignacion) {
        asignacion.id = this.generarId();
        asignacion.estado = 'Activa';
        this.asignaciones.push(asignacion);
        this.guardarDatos();
        this.renderizarAsignaciones();
    }

    eliminarAsignacion(id) {
        this.asignaciones = this.asignaciones.filter(a => a.id !== id);
        this.guardarDatos();
        this.renderizarAsignaciones();
    }

    // Pagos
    agregarPago(pago) {
        pago.id = this.generarId();
        this.pagos.push(pago);
        this.guardarDatos();
        this.renderizarPagos();
    }

    eliminarPago(id) {
        this.pagos = this.pagos.filter(p => p.id !== id);
        this.guardarDatos();
        this.renderizarPagos();
    }

    // Renderizado
    renderizarTablas() {
        this.renderizarAlumnos();
        this.renderizarClases();
        this.renderizarAsignaciones();
        this.renderizarPagos();
        this.actualizarSelects();
    }

    renderizarAlumnos() {
        const tbody = document.querySelector('#alumnosTable tbody');
        tbody.innerHTML = '';

        this.alumnos.forEach(alumno => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${alumno.id}</td>
                <td>${alumno.nombre}</td>
                <td>${alumno.telefono}</td>
                <td>${alumno.email || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="app.eliminarAlumno('${alumno.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    renderizarClases() {
        const tbody = document.querySelector('#clasesTable tbody');
        tbody.innerHTML = '';

        this.clases.forEach(clase => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${clase.id}</td>
                <td>${clase.nombre}</td>
                <td>${clase.dia}</td>
                <td>${clase.hora}</td>
                <td>$${parseFloat(clase.precio).toFixed(2)}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="app.eliminarClase('${clase.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    renderizarAsignaciones() {
        const tbody = document.querySelector('#asignacionesTable tbody');
        tbody.innerHTML = '';

        this.asignaciones.forEach(asignacion => {
            const alumno = this.alumnos.find(a => a.id === asignacion.alumnoId);
            const clase = this.clases.find(c => c.id === asignacion.claseId);
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${asignacion.id}</td>
                <td>${alumno ? alumno.nombre : 'N/A'}</td>
                <td>${clase ? clase.nombre : 'N/A'}</td>
                <td>${asignacion.fecha}</td>
                <td><span class="badge bg-success">${asignacion.estado}</span></td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="app.eliminarAsignacion('${asignacion.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    renderizarPagos() {
        const tbody = document.querySelector('#pagosTable tbody');
        tbody.innerHTML = '';

        this.pagos.forEach(pago => {
            const alumno = this.alumnos.find(a => a.id === pago.alumnoId);
            const clase = this.clases.find(c => c.id === pago.claseId);
            
            const estadoClass = pago.estado === 'Pagado' ? 'bg-success' : 'bg-warning';
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${pago.id}</td>
                <td>${alumno ? alumno.nombre : 'N/A'}</td>
                <td>${clase ? clase.nombre : 'N/A'}</td>
                <td>$${parseFloat(pago.monto).toFixed(2)}</td>
                <td>${pago.fecha}</td>
                <td><span class="badge ${estadoClass}">${pago.estado}</span></td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="app.eliminarPago('${pago.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    actualizarSelects() {
        // Actualizar select de alumnos
        const selectAlumnos = document.querySelectorAll('#asignacionAlumno, #pagoAlumno');
        selectAlumnos.forEach(select => {
            const currentValue = select.value;
            select.innerHTML = '<option value="">Seleccionar...</option>';
            this.alumnos.forEach(alumno => {
                const option = document.createElement('option');
                option.value = alumno.id;
                option.textContent = alumno.nombre;
                select.appendChild(option);
            });
            if (currentValue) select.value = currentValue;
        });

        // Actualizar select de clases
        const selectClases = document.querySelectorAll('#asignacionClase, #pagoClase');
        selectClases.forEach(select => {
            const currentValue = select.value;
            select.innerHTML = '<option value="">Seleccionar...</option>';
            this.clases.forEach(clase => {
                const option = document.createElement('option');
                option.value = clase.id;
                option.textContent = `${clase.nombre} - ${clase.dia} ${clase.hora}`;
                select.appendChild(option);
            });
            if (currentValue) select.value = currentValue;
        });
    }

    configurarEventListeners() {
        // Limpiar formularios al cerrar modales
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('hidden.bs.modal', () => {
                const form = modal.querySelector('form');
                if (form) form.reset();
            });
        });

        // Auto-llenar monto al seleccionar clase en pago
        document.getElementById('pagoClase').addEventListener('change', (e) => {
            const claseId = e.target.value;
            const clase = this.clases.find(c => c.id === claseId);
            const montoInput = document.getElementById('pagoMonto');
            if (clase) {
                montoInput.value = clase.precio;
            } else {
                montoInput.value = '';
            }
        });

        // Establecer fecha actual por defecto
        document.getElementById('pagoFecha').valueAsDate = new Date();
        document.getElementById('asignacionFecha').valueAsDate = new Date();
    }
}

// Instancia global de la aplicación
let app;

// Funciones globales para los botones
function guardarAlumno() {
    const nombre = document.getElementById('alumnoNombre').value.trim();
    const telefono = document.getElementById('alumnoTelefono').value.trim();
    const email = document.getElementById('alumnoEmail').value.trim();

    if (!nombre || !telefono) {
        alert('Por favor complete los campos obligatorios');
        return;
    }

    app.agregarAlumno({ nombre, telefono, email });
    
    // Cerrar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('alumnoModal'));
    modal.hide();
}

function guardarClase() {
    const nombre = document.getElementById('claseNombre').value.trim();
    const dia = document.getElementById('claseDia').value;
    const hora = document.getElementById('claseHora').value;
    const precio = document.getElementById('clasePrecio').value;

    if (!nombre || !dia || !hora || !precio) {
        alert('Por favor complete todos los campos');
        return;
    }

    app.agregarClase({ nombre, dia, hora, precio });
    
    // Cerrar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('claseModal'));
    modal.hide();
}

function guardarAsignacion() {
    const alumnoId = document.getElementById('asignacionAlumno').value;
    const claseId = document.getElementById('asignacionClase').value;
    const fecha = document.getElementById('asignacionFecha').value;

    if (!alumnoId || !claseId || !fecha) {
        alert('Por favor complete todos los campos');
        return;
    }

    app.agregarAsignacion({ alumnoId, claseId, fecha });
    
    // Cerrar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('asignacionModal'));
    modal.hide();
}

function guardarPago() {
    const alumnoId = document.getElementById('pagoAlumno').value;
    const claseId = document.getElementById('pagoClase').value;
    const monto = document.getElementById('pagoMonto').value;
    const fecha = document.getElementById('pagoFecha').value;
    const estado = document.getElementById('pagoEstado').value;

    if (!alumnoId || !claseId || !monto || !fecha) {
        alert('Por favor complete los campos obligatorios');
        return;
    }

    app.agregarPago({ alumnoId, claseId, monto, fecha, estado });
    
    // Cerrar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('pagoModal'));
    modal.hide();
}

// Inicializar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    app = new GimnasioApp();
});
