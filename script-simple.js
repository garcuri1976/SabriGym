// API Simple para Gimnasio MySQL
const baseURL = 'http://localhost:3000/api';

// Estado global
let alumnos = [];
let clases = [];
let asignaciones = [];
let pagos = [];

// Variables de paginación
const REGISTROS_POR_PAGINA = 12;
let paginaActual = 1;
let alumnosFiltrados = [];

// Variables de paginación para clases
let paginaActualClases = 1;
let clasesFiltradas = [];

// Funciones de la API
async function hacerPeticion(url, options = {}) {
    try {
        const response = await fetch(`${baseURL}${url}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error en petición:', error);
        throw error;
    }
}

// Cargar datos
async function cargarAlumnos() {
    console.log('Cargando alumnos...');
    try {
        alumnos = await hacerPeticion('/alumnos');
        console.log('Alumnos cargados:', alumnos);
        
        // Ordenar por ID descendente inmediatamente después de cargar
        alumnos.sort((a, b) => b.id - a.id);
        
        renderizarAlumnos();
    } catch (error) {
        console.error('Error cargando alumnos:', error);
        mostrarMensaje('Error al cargar alumnos', 'error');
    }
}

async function cargarClases() {
    try {
        clases = await hacerPeticion('/clases');
        renderizarClases();
    } catch (error) {
        console.error('Error cargando clases:', error);
    }
}

async function cargarAsignaciones() {
    try {
        asignaciones = await hacerPeticion('/asignaciones');
        renderizarAsignaciones();
    } catch (error) {
        console.error('Error cargando asignaciones:', error);
    }
}

async function cargarPagos() {
    try {
        pagos = await hacerPeticion('/pagos');
        renderizarPagos();
    } catch (error) {
        console.error('Error cargando pagos:', error);
    }
}

// Renderizado
function renderizarAlumnos(alumnosAMostrar = null) {
    const tbody = document.querySelector('#alumnosTable tbody');
    tbody.innerHTML = '';

    // Usar los alumnos filtrados si se proporcionan, si no usar todos
    alumnosFiltrados = alumnosAMostrar || alumnos;
    
    // Reiniciar a la primera página si es una nueva búsqueda
    if (alumnosAMostrar !== null) {
        paginaActual = 1;
    }
    
    // Ordenar alumnos por ID descendente (el último primero)
    const alumnosOrdenados = [...alumnosFiltrados].sort((a, b) => b.id - a.id);

    // Calcular paginación
    const totalRegistros = alumnosOrdenados.length;
    const totalPaginas = Math.ceil(totalRegistros / REGISTROS_POR_PAGINA);
    const indiceInicio = (paginaActual - 1) * REGISTROS_POR_PAGINA;
    const indiceFin = Math.min(indiceInicio + REGISTROS_POR_PAGINA, totalRegistros);
    
    // Obtener registros de la página actual
    const alumnosPagina = alumnosOrdenados.slice(indiceInicio, indiceFin);

    // Renderizar alumnos de la página actual
    alumnosPagina.forEach(alumno => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${alumno.id}</td>
            <td>${alumno.nombre || ''}</td>
            <td>${alumno.apellido || ''}</td>
            <td>${alumno.telefono}</td>
            <td>${alumno.email || '-'}</td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick="editarAlumno(${alumno.id})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="eliminarAlumno(${alumno.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Actualizar controles de paginación
    actualizarPaginacion(totalRegistros, totalPaginas);
}

// Funciones de paginación
function actualizarPaginacion(totalRegistros, totalPaginas) {
    // Actualizar información de registros
    const infoPaginacion = document.getElementById('infoPaginacion');
    const registroInicio = (paginaActual - 1) * REGISTROS_POR_PAGINA + 1;
    const registroFin = Math.min(paginaActual * REGISTROS_POR_PAGINA, totalRegistros);
    
    if (totalRegistros === 0) {
        infoPaginacion.textContent = 'Mostrando 0 de 0 registros';
    } else {
        infoPaginacion.textContent = `Mostrando ${registroInicio}-${registroFin} de ${totalRegistros} registros`;
    }

    // Actualizar botones de paginación
    const paginacionUl = document.getElementById('paginacionAlumnos');
    paginacionUl.innerHTML = '';

    // Botón Anterior
    const liAnterior = document.createElement('li');
    liAnterior.className = `page-item ${paginaActual === 1 ? 'disabled' : ''}`;
    liAnterior.innerHTML = `<a class="page-link" href="#" onclick="cambiarPagina('anterior')">Anterior</a>`;
    paginacionUl.appendChild(liAnterior);

    // Números de página
    for (let i = 1; i <= totalPaginas; i++) {
        // Limitar a 5 páginas como máximo para no saturar la interfaz
        if (i === 1 || i === totalPaginas || (i >= paginaActual - 1 && i <= paginaActual + 1)) {
            const liPagina = document.createElement('li');
            liPagina.className = `page-item ${i === paginaActual ? 'active' : ''}`;
            liPagina.innerHTML = `<a class="page-link" href="#" onclick="cambiarPagina(${i})">${i}</a>`;
            paginacionUl.appendChild(liPagina);
        } else if (i === paginaActual - 2 || i === paginaActual + 2) {
            // Agregar elipsis para páginas intermedias
            const liElipsis = document.createElement('li');
            liElipsis.className = 'page-item disabled';
            liElipsis.innerHTML = '<span class="page-link">...</span>';
            paginacionUl.appendChild(liElipsis);
        }
    }

    // Botón Siguiente
    const liSiguiente = document.createElement('li');
    liSiguiente.className = `page-item ${paginaActual === totalPaginas ? 'disabled' : ''}`;
    liSiguiente.innerHTML = `<a class="page-link" href="#" onclick="cambiarPagina('siguiente')">Siguiente</a>`;
    paginacionUl.appendChild(liSiguiente);
}

function cambiarPagina(pagina) {
    if (pagina === 'anterior') {
        if (paginaActual > 1) {
            paginaActual--;
        }
    } else if (pagina === 'siguiente') {
        const totalPaginas = Math.ceil(alumnosFiltrados.length / REGISTROS_POR_PAGINA);
        if (paginaActual < totalPaginas) {
            paginaActual++;
        }
    } else {
        paginaActual = pagina;
    }
    
    // Renderizar la página actual
    renderizarAlumnos(alumnosFiltrados.length === alumnos.length ? null : alumnosFiltrados);
}

function renderizarClases(clasesAMostrar = null) {
    const tbody = document.querySelector('#clasesTable tbody');
    tbody.innerHTML = '';

    // Usar las clases filtradas si se proporcionan, si no usar todas
    clasesFiltradas = clasesAMostrar || clases;
    
    // Reiniciar a la primera página si es una nueva búsqueda
    if (clasesAMostrar !== null) {
        paginaActualClases = 1;
    }
    
    // Ordenar clases por ID descendente (la última primero)
    const clasesOrdenadas = [...clasesFiltradas].sort((a, b) => b.id - a.id);

    // Calcular paginación
    const totalRegistros = clasesOrdenadas.length;
    const totalPaginas = Math.ceil(totalRegistros / REGISTROS_POR_PAGINA);
    const indiceInicio = (paginaActualClases - 1) * REGISTROS_POR_PAGINA;
    const indiceFin = Math.min(indiceInicio + REGISTROS_POR_PAGINA, totalRegistros);
    
    // Obtener registros de la página actual
    const clasesPagina = clasesOrdenadas.slice(indiceInicio, indiceFin);

    // Renderizar clases de la página actual
    clasesPagina.forEach(clase => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${clase.id}</td>
            <td>${clase.nombre}</td>
            <td>${clase.dia}</td>
            <td>${clase.hora}</td>
            <td>$${clase.precio}</td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick="editarClase(${clase.id})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="eliminarClase(${clase.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Actualizar controles de paginación
    actualizarPaginacionClases(totalRegistros, totalPaginas);
}

function actualizarPaginacionClases(totalRegistros, totalPaginas) {
    // Actualizar información de registros
    const infoPaginacion = document.getElementById('infoPaginacionClases');
    const registroInicio = (paginaActualClases - 1) * REGISTROS_POR_PAGINA + 1;
    const registroFin = Math.min(paginaActualClases * REGISTROS_POR_PAGINA, totalRegistros);
    
    if (totalRegistros === 0) {
        infoPaginacion.textContent = 'Mostrando 0 de 0 registros';
    } else {
        infoPaginacion.textContent = `Mostrando ${registroInicio}-${registroFin} de ${totalRegistros} registros`;
    }

    // Actualizar botones de paginación
    const paginacionUl = document.getElementById('paginacionClases');
    paginacionUl.innerHTML = '';

    // Botón Anterior
    const liAnterior = document.createElement('li');
    liAnterior.className = `page-item ${paginaActualClases === 1 ? 'disabled' : ''}`;
    liAnterior.innerHTML = `<a class="page-link" href="#" onclick="cambiarPaginaClases('anterior')">Anterior</a>`;
    paginacionUl.appendChild(liAnterior);

    // Números de página
    for (let i = 1; i <= totalPaginas; i++) {
        // Limitar a 5 páginas como máximo para no saturar la interfaz
        if (i === 1 || i === totalPaginas || (i >= paginaActualClases - 1 && i <= paginaActualClases + 1)) {
            const liPagina = document.createElement('li');
            liPagina.className = `page-item ${i === paginaActualClases ? 'active' : ''}`;
            liPagina.innerHTML = `<a class="page-link" href="#" onclick="cambiarPaginaClases(${i})">${i}</a>`;
            paginacionUl.appendChild(liPagina);
        } else if (i === paginaActualClases - 2 || i === paginaActualClases + 2) {
            // Agregar elipsis para páginas intermedias
            const liElipsis = document.createElement('li');
            liElipsis.className = 'page-item disabled';
            liElipsis.innerHTML = '<span class="page-link">...</span>';
            paginacionUl.appendChild(liElipsis);
        }
    }

    // Botón Siguiente
    const liSiguiente = document.createElement('li');
    liSiguiente.className = `page-item ${paginaActualClases === totalPaginas ? 'disabled' : ''}`;
    liSiguiente.innerHTML = `<a class="page-link" href="#" onclick="cambiarPaginaClases('siguiente')">Siguiente</a>`;
    paginacionUl.appendChild(liSiguiente);
}

function cambiarPaginaClases(pagina) {
    if (pagina === 'anterior') {
        if (paginaActualClases > 1) {
            paginaActualClases--;
        }
    } else if (pagina === 'siguiente') {
        const totalPaginas = Math.ceil(clasesFiltradas.length / REGISTROS_POR_PAGINA);
        if (paginaActualClases < totalPaginas) {
            paginaActualClases++;
        }
    } else {
        paginaActualClases = pagina;
    }
    
    // Renderizar la página actual
    renderizarClases(clasesFiltradas.length === clases.length ? null : clasesFiltradas);
}

// Funciones de búsqueda para clases
function buscarPorNombreClase() {
    const terminoBusqueda = document.getElementById('busquedaClase').value.trim().toLowerCase();
    
    if (terminoBusqueda === '') {
        mostrarTodasClases();
        return;
    }
    
    const clasesFiltradas = clases.filter(clase => 
        clase.nombre.toLowerCase().includes(terminoBusqueda)
    );
    
    renderizarClases(clasesFiltradas);
}

function mostrarTodasClases() {
    document.getElementById('busquedaClase').value = '';
    paginaActualClases = 1;
    renderizarClases();
}

function renderizarAsignaciones() {
    const tbody = document.querySelector('#asignacionesTable tbody');
    tbody.innerHTML = '';

    asignaciones.forEach(asignacion => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${asignacion.id}</td>
            <td>${asignacion.alumno_nombre}</td>
            <td>${asignacion.clase_nombre}</td>
            <td>${asignacion.fecha_inicio}</td>
            <td><span class="badge bg-success">${asignacion.estado}</span></td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="eliminarAsignacion(${asignacion.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderizarPagos() {
    const tbody = document.querySelector('#pagosTable tbody');
    tbody.innerHTML = '';

    pagos.forEach(pago => {
        const estadoClass = pago.estado === 'Pagado' ? 'bg-success' : 
                           pago.estado === 'Pendiente' ? 'bg-warning' : 'bg-danger';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${pago.id}</td>
            <td>${pago.alumno_nombre}</td>
            <td>${pago.clase_nombre}</td>
            <td>$${parseFloat(pago.monto).toFixed(2)}</td>
            <td>${pago.fecha_pago}</td>
            <td><span class="badge ${estadoClass}">${pago.estado}</span></td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="eliminarPago(${pago.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// CRUD Operations
async function agregarAlumno(alumno) {
    try {
        const nuevoAlumno = await hacerPeticion('/alumnos', {
            method: 'POST',
            body: JSON.stringify(alumno)
        });
        alumnos.push(nuevoAlumno);
        renderizarAlumnos();
        actualizarSelects();
        mostrarMensaje('Alumno agregado exitosamente', 'success');
    } catch (error) {
        mostrarMensaje('Error al agregar alumno', 'error');
    }
}

async function guardarAlumno() {
    const nombre = document.getElementById('alumnoNombre').value.trim();
    const apellido = document.getElementById('alumnoApellido').value.trim();
    const telefono = document.getElementById('alumnoTelefono').value.trim();
    const email = document.getElementById('alumnoEmail').value.trim();

    if (!nombre || !apellido || !telefono) {
        alert('Por favor complete los campos obligatorios');
        return;
    }

    const alumno = { nombre, apellido, telefono, email };
    
    // Si estamos editando, actualizamos; si no, agregamos
    const form = document.getElementById('alumnoForm');
    const editingId = form.dataset.editingId;
    
    if (editingId) {
        await actualizarAlumno(parseInt(editingId), alumno);
    } else {
        await agregarAlumno(alumno);
    }
    
    // Limpiar formulario
    form.reset();
    delete form.dataset.editingId;
    
    // Cerrar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('alumnoModal'));
    modal.hide();
}

// Funciones para clases
async function editarClase(id) {
    const clase = clases.find(c => c.id === id);
    if (!clase) return;

    // Llenar el formulario con los datos de la clase
    document.getElementById('claseNombre').value = clase.nombre || '';
    document.getElementById('claseDia').value = clase.dia || '';
    document.getElementById('claseHora').value = clase.hora || '';
    document.getElementById('clasePrecio').value = clase.precio || '';

    // Cambiar el título del modal
    document.querySelector('#claseModal .modal-title').textContent = 'Editar Clase';

    // Marcar que estamos editando
    const form = document.getElementById('claseForm');
    form.dataset.editingId = id;

    // Abrir el modal
    const modal = new bootstrap.Modal(document.getElementById('claseModal'));
    modal.show();
}

async function guardarClase() {
    const nombre = document.getElementById('claseNombre').value.trim();
    const dia = document.getElementById('claseDia').value.trim();
    const hora = document.getElementById('claseHora').value.trim();
    const precio = document.getElementById('clasePrecio').value.trim();

    if (!nombre || !dia || !hora || !precio) {
        alert('Por favor complete todos los campos obligatorios');
        return;
    }

    const clase = { nombre, dia, hora, precio: parseFloat(precio) };
    
    // Si estamos editando, actualizamos; si no, agregamos
    const form = document.getElementById('claseForm');
    const editingId = form.dataset.editingId;
    
    if (editingId) {
        await actualizarClase(parseInt(editingId), clase);
    } else {
        await agregarClase(clase);
    }
    
    // Limpiar formulario
    form.reset();
    delete form.dataset.editingId;
    
    // Cerrar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('claseModal'));
    modal.hide();
}

async function agregarClase(clase) {
    try {
        await hacerPeticion('/clases', {
            method: 'POST',
            body: JSON.stringify(clase)
        });

        await cargarClases();
        mostrarMensaje('Clase agregada exitosamente', 'success');
    } catch (error) {
        mostrarMensaje('Error al agregar clase', 'error');
    }
}

async function actualizarClase(id, clase) {
    try {
        await hacerPeticion(`/clases/${id}`, {
            method: 'PUT',
            body: JSON.stringify(clase)
        });

        // Recargar las clases desde la base de datos para asegurar sincronización
        await cargarClases();
        mostrarMensaje('Clase actualizada exitosamente', 'success');
    } catch (error) {
        mostrarMensaje('Error al actualizar clase', 'error');
    }
}

async function eliminarClase(id) {
    if (!confirm('¿Está seguro de que desea eliminar esta clase?')) {
        return;
    }

    try {
        await hacerPeticion(`/clases/${id}`, {
            method: 'DELETE'
        });

        // Eliminar la clase de la lista
        clases = clases.filter(c => c.id !== id);
        
        renderizarClases();
        mostrarMensaje('Clase eliminada exitosamente', 'success');
    } catch (error) {
        mostrarMensaje('Error al eliminar clase', 'error');
    }
}

async function actualizarAlumno(id, alumno) {
    try {
        await hacerPeticion(`/alumnos/${id}`, {
            method: 'PUT',
            body: JSON.stringify(alumno)
        });

        // Recargar los alumnos desde la base de datos para asegurar sincronización
        await cargarAlumnos();
        actualizarSelects();
        mostrarMensaje('Alumno actualizado exitosamente', 'success');
    } catch (error) {
        mostrarMensaje('Error al actualizar alumno', 'error');
    }
}

async function editarAlumno(id) {
    const alumno = alumnos.find(a => a.id === id);
    if (!alumno) return;

    // Llenar el formulario con los datos del alumno
    document.getElementById('alumnoNombre').value = alumno.nombre || '';
    
    // Manejar caso cuando no existe el campo apellido (datos antiguos)
    if (alumno.apellido !== undefined && alumno.apellido !== null) {
        document.getElementById('alumnoApellido').value = alumno.apellido;
    } else {
        // Si no hay apellido, intentar separar del nombre completo
        const nombreCompleto = alumno.nombre || '';
        const partes = nombreCompleto.split(' ');
        if (partes.length > 1) {
            document.getElementById('alumnoNombre').value = partes[0];
            document.getElementById('alumnoApellido').value = partes.slice(1).join(' ');
        } else {
            document.getElementById('alumnoApellido').value = '';
        }
    }
    
    document.getElementById('alumnoTelefono').value = alumno.telefono;
    document.getElementById('alumnoEmail').value = alumno.email || '';

    // Cambiar el título del modal
    document.querySelector('#alumnoModal .modal-title').textContent = 'Editar Alumno';

    // Marcar que estamos editando
    const form = document.getElementById('alumnoForm');
    form.dataset.editingId = id;

    // Abrir el modal
    const modal = new bootstrap.Modal(document.getElementById('alumnoModal'));
    modal.show();
}

async function eliminarAlumno(id) {
    if (!confirm('¿Está seguro de eliminar este alumno?')) return;
    
    try {
        await hacerPeticion(`/alumnos/${id}`, { method: 'DELETE' });
        alumnos = alumnos.filter(a => a.id !== id);
        renderizarAlumnos();
        actualizarSelects();
        mostrarMensaje('Alumno eliminado exitosamente', 'success');
    } catch (error) {
        mostrarMensaje('Error al eliminar alumno', 'error');
    }
}

// Funciones de búsqueda
function buscarPorApellido() {
    const terminoBusqueda = document.getElementById('busquedaApellido').value.trim().toLowerCase();
    
    if (!terminoBusqueda) {
        mostrarMensaje('Por favor ingrese un apellido para buscar', 'warning');
        return;
    }
    
    // Filtrar alumnos por apellido (búsqueda insensible a mayúsculas/minúsculas)
    const alumnosFiltrados = alumnos.filter(alumno => 
        alumno.apellido && alumno.apellido.toLowerCase().includes(terminoBusqueda)
    );
    
    if (alumnosFiltrados.length === 0) {
        mostrarMensaje('No se encontraron alumnos con ese apellido', 'info');
        renderizarAlumnos([]); // Mostrar tabla vacía
    } else {
        mostrarMensaje(`Se encontraron ${alumnosFiltrados.length} alumno(s)`, 'success');
        renderizarAlumnos(alumnosFiltrados);
    }
}

function mostrarTodosAlumnos() {
    // Limpiar campo de búsqueda
    document.getElementById('busquedaApellido').value = '';
    
    // Mostrar todos los alumnos
    renderizarAlumnos();
    mostrarMensaje('Mostrando todos los alumnos', 'info');
}

// Actualizar selects
function actualizarSelects() {
    // Actualizar select de alumnos
    const selectAlumnos = document.querySelectorAll('#asignacionAlumno, #pagoAlumno');
    selectAlumnos.forEach(select => {
        const currentValue = select.value;
        select.innerHTML = '<option value="">Seleccionar...</option>';
        alumnos.forEach(alumno => {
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
        clases.forEach(clase => {
            const option = document.createElement('option');
            option.value = clase.id;
            option.textContent = `${clase.nombre} - ${clase.dia} ${clase.hora}`;
            select.appendChild(option);
        });
        if (currentValue) select.value = currentValue;
    });
}

// Funciones para cargar opciones en los selectores
async function cargarOpcionesAsignacion() {
    await Promise.all([cargarAlumnosSelect(), cargarClasesSelect()]);
}

async function cargarAlumnosSelect() {
    try {
        const select = document.getElementById('asignacionAlumno');
        select.innerHTML = '<option value="">Seleccionar...</option>';
        
        // Obtener solo alumnos activos y ordenar por apellido alfabéticamente
        const alumnosActivos = alumnos.filter(a => a.activo === 1);
        const alumnosOrdenados = alumnosActivos.sort((a, b) => {
            // Ordenar por apellido, si no hay apellido, ordenar por nombre
            const apellidoA = a.apellido || a.nombre || '';
            const apellidoB = b.apellido || b.nombre || '';
            return apellidoA.localeCompare(apellidoB);
        });
        
        // Crear opciones con formato "Apellido, Nombre"
        alumnosOrdenados.forEach(alumno => {
            const option = document.createElement('option');
            const nombreCompleto = alumno.apellido 
                ? `${alumno.apellido}, ${alumno.nombre}`
                : alumno.nombre || 'Sin nombre';
            option.value = alumno.id;
            option.textContent = nombreCompleto;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error al cargar alumnos:', error);
    }
}

async function cargarClasesSelect() {
    try {
        const select = document.getElementById('asignacionClase');
        select.innerHTML = '<option value="">Seleccionar...</option>';
        
        // Ordenar clases por nombre
        const clasesOrdenadas = [...clases].sort((a, b) => a.nombre.localeCompare(b.nombre));
        
        clasesOrdenadas.forEach(clase => {
            const option = document.createElement('option');
            option.value = clase.id;
            option.textContent = `${clase.nombre} - ${clase.dia} ${clase.hora}`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error al cargar clases:', error);
    }
}

// Función de búsqueda por texto libre en alumnos
function filtrarAlumnosPorLetra() {
    const texto = document.getElementById('busquedaAlumnoAsignacion').value.trim().toLowerCase();
    const select = document.getElementById('asignacionAlumno');
    
    // Obtener solo alumnos activos
    const alumnosActivos = alumnos.filter(a => a.activo === 1);
    
    // Filtrar por texto en apellido o nombre
    let alumnosFiltrados = alumnosActivos;
    if (texto && texto.length > 0) {
        alumnosFiltrados = alumnosActivos.filter(alumno => {
            const apellido = alumno.apellido || '';
            const nombre = alumno.nombre || '';
            const nombreCompleto = `${apellido} ${nombre}`.toLowerCase();
            return nombreCompleto.includes(texto) || apellido.toLowerCase().includes(texto) || nombre.toLowerCase().includes(texto);
        });
    }
    
    // Ordenar alfabéticamente por apellido
    const alumnosOrdenados = alumnosFiltrados.sort((a, b) => {
        const apellidoA = a.apellido || a.nombre || '';
        const apellidoB = b.apellido || b.nombre || '';
        return apellidoA.localeCompare(apellidoB);
    });
    
    // Actualizar el select
    select.innerHTML = '<option value="">Seleccionar...</option>';
    alumnosOrdenados.forEach(alumno => {
        const option = document.createElement('option');
        const nombreCompleto = alumno.apellido 
            ? `${alumno.apellido}, ${alumno.nombre}`
            : alumno.nombre || 'Sin nombre';
        option.value = alumno.id;
        option.textContent = nombreCompleto;
        select.appendChild(option);
    });
    
    // Mostrar mensaje si no hay resultados
    if (alumnosOrdenados.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'No hay alumnos que coincidan con la búsqueda';
        option.disabled = true;
        select.appendChild(option);
    }
}

// Función de búsqueda por texto en clases
function filtrarClasesPorTexto() {
    const texto = document.getElementById('busquedaClaseAsignacion').value.trim().toLowerCase();
    const select = document.getElementById('asignacionClase');
    
    // Filtrar por texto en nombre, día u hora
    let clasesFiltradas = clases;
    if (texto && texto.length > 0) {
        clasesFiltradas = clases.filter(clase => {
            const nombre = clase.nombre || '';
            const dia = clase.dia || '';
            const hora = clase.hora || '';
            const textoCompleto = `${nombre} ${dia} ${hora}`.toLowerCase();
            return textoCompleto.includes(texto) || 
                   nombre.toLowerCase().includes(texto) || 
                   dia.toLowerCase().includes(texto) || 
                   hora.toLowerCase().includes(texto);
        });
    }
    
    // Ordenar alfabéticamente por nombre
    const clasesOrdenadas = clasesFiltradas.sort((a, b) => a.nombre.localeCompare(b.nombre));
    
    // Actualizar el select
    select.innerHTML = '<option value="">Seleccionar...</option>';
    clasesOrdenadas.forEach(clase => {
        const option = document.createElement('option');
        option.value = clase.id;
        option.textContent = `${clase.nombre} - ${clase.dia} ${clase.hora}`;
        select.appendChild(option);
    });
    
    // Mostrar mensaje si no hay resultados
    if (clasesOrdenadas.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'No hay clases que coincidan con la búsqueda';
        option.disabled = true;
        select.appendChild(option);
    }
}

function limpiarBusquedaAlumnoAsignacion() {
    document.getElementById('busquedaAlumnoAsignacion').value = '';
    cargarAlumnosSelect();
}

function limpiarBusquedaClaseAsignacion() {
    document.getElementById('busquedaClaseAsignacion').value = '';
    cargarClasesSelect();
}

// Funciones para asignaciones
async function guardarAsignacion() {
    const alumnoId = document.getElementById('asignacionAlumno').value;
    const claseId = document.getElementById('asignacionClase').value;
    const fechaInicio = document.getElementById('asignacionFecha').value;

    if (!alumnoId || !claseId || !fechaInicio) {
        alert('Por favor complete todos los campos obligatorios');
        return;
    }

    const asignacion = { 
        alumno_id: parseInt(alumnoId), 
        clase_id: parseInt(claseId), 
        fecha_inicio: fechaInicio 
    };
    
    try {
        await hacerPeticion('/asignaciones', {
            method: 'POST',
            body: JSON.stringify(asignacion)
        });

        // Limpiar formulario
        document.getElementById('asignacionForm').reset();
        
        // Cerrar modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('asignacionModal'));
        modal.hide();
        
        // Recargar asignaciones
        await cargarAsignaciones();
        
        mostrarMensaje('Asignación guardada exitosamente', 'success');
    } catch (error) {
        mostrarMensaje('Error al guardar asignación', 'error');
    }
}

async function cargarAsignaciones() {
    try {
        asignaciones = await hacerPeticion('/asignaciones');
        renderizarAsignaciones();
    } catch (error) {
        console.error('Error al cargar asignaciones:', error);
    }
}

function renderizarAsignaciones() {
    const tbody = document.querySelector('#asignacionesTable tbody');
    tbody.innerHTML = '';

    asignaciones.forEach(asignacion => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${asignacion.id}</td>
            <td>${asignacion.alumno_nombre}</td>
            <td>${asignacion.clase_nombre}</td>
            <td>${asignacion.fecha_inicio}</td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick="editarAsignacion(${asignacion.id})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="eliminarAsignacion(${asignacion.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function editarAsignacion(id) {
    const asignacion = asignaciones.find(a => a.id === id);
    if (!asignacion) return;

    // Llenar el formulario con los datos de la asignación
    document.getElementById('asignacionAlumno').value = asignacion.alumno_id;
    document.getElementById('asignacionClase').value = asignacion.clase_id;
    document.getElementById('asignacionFecha').value = asignacion.fecha_inicio;

    // Cambiar el título del modal
    document.querySelector('#asignacionModal .modal-title').textContent = 'Editar Asignación';

    // Abrir el modal
    const modal = new bootstrap.Modal(document.getElementById('asignacionModal'));
    modal.show();
}

async function eliminarAsignacion(id) {
    if (!confirm('¿Está seguro de que desea eliminar esta asignación?')) {
        return;
    }

    try {
        await hacerPeticion(`/asignaciones/${id}`, {
            method: 'DELETE'
        });

        // Eliminar la asignación de la lista
        asignaciones = asignaciones.filter(a => a.id !== id);
        
        renderizarAsignaciones();
        mostrarMensaje('Asignación eliminada exitosamente', 'success');
    } catch (error) {
        mostrarMensaje('Error al eliminar asignación', 'error');
    }
}

// Utilidades
function mostrarMensaje(mensaje, tipo) {
    const toastHtml = `
        <div class="toast align-items-center text-white bg-${tipo === 'success' ? 'success' : 'danger'} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    ${mensaje}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;

    const toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    toastContainer.innerHTML = toastHtml;
    document.body.appendChild(toastContainer);

    const toast = new bootstrap.Toast(toastContainer.querySelector('.toast'));
    toast.show();

    setTimeout(() => {
        document.body.removeChild(toastContainer);
    }, 5000);
}

// Inicialización
async function init() {
    console.log('Inicializando aplicación...');
    try {
        await Promise.all([
            cargarAlumnos(),
            cargarClases(),
            cargarAsignaciones(),
            cargarPagos()
        ]);
        actualizarSelects();
        console.log('Aplicación inicializada correctamente');
    } catch (error) {
        console.error('Error en inicialización:', error);
        mostrarMensaje('Error al inicializar la aplicación', 'error');
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);
