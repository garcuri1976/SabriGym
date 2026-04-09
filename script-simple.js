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

// Función para verificar si una clase tiene alumnos asignados
function claseTieneAlumnos(claseId) {
    return asignaciones.some(a => a.clase_id === claseId);
}

// Función para cargar clases en el select de asignación (solo clases sin alumnos)
function actualizarSelectClasesAsignacion() {
    try {
        const select = document.getElementById('asignacionClase');
        select.innerHTML = '<option value="">Seleccionar...</option>';
        
        // Filtrar solo clases sin alumnos asignadas
        const clasesSinAlumnos = clases.filter(clase => !claseTieneAlumnos(clase.id));
        
        // Ordenar clases por nombre
        const clasesOrdenadas = clasesSinAlumnos.sort((a, b) => a.nombre.localeCompare(b.nombre));
        
        clasesOrdenadas.forEach(clase => {
            const option = document.createElement('option');
            option.value = clase.id;
            option.textContent = `${clase.nombre} - ${clase.dia} ${clase.hora}`;
            select.appendChild(option);
        });
        
        // Si no hay clases disponibles, mostrar mensaje
        if (clasesSinAlumnos.length === 0) {
            const option = document.createElement('option');
            option.value = "";
            option.textContent = "No hay clases disponibles sin alumnos";
            option.disabled = true;
            select.appendChild(option);
        }
    } catch (error) {
        console.error('Error al cargar clases:', error);
    }
}

// Función para actualizar el estado de las clases según si tienen alumnos
async function actualizarEstadoClases() {
    try {
        // Obtener todas las clases
        const todasLasClases = await hacerPeticion('/clases');
        
        // Para cada clase, verificar si tiene alumnos y actualizar su estado
        for (const clase of todasLasClases) {
            const tieneAlumnos = claseTieneAlumnos(clase.id);
            const nuevoEstado = tieneAlumnos ? 1 : 0; // 1 = activa, 0 = desactivada
            
            // Solo actualizar si el estado es diferente
            if (clase.activa !== nuevoEstado) {
                await hacerPeticion(`/clases/${clase.id}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        nombre: clase.nombre,
                        dia: clase.dia,
                        hora: clase.hora,
                        precio: clase.precio,
                        activa: nuevoEstado
                    })
                });
            }
        }
        
        // Recargar las clases para actualizar la UI
        await cargarClases();
    } catch (error) {
        console.error('Error al actualizar estado de clases:', error);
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

    // Agrupar asignaciones por clase
    const clasesConAsignaciones = {};
    
    asignaciones.forEach(asignacion => {
        if (!clasesConAsignaciones[asignacion.clase_id]) {
            clasesConAsignaciones[asignacion.clase_id] = {
                id: asignacion.clase_id,
                nombre: asignacion.clase_nombre,
                dia: asignacion.clase_dia,
                hora: asignacion.clase_hora,
                precio: asignacion.clase_precio,
                cantidad_alumnos: 0,
                asignaciones: []
            };
        }
        clasesConAsignaciones[asignacion.clase_id].cantidad_alumnos++;
        clasesConAsignaciones[asignacion.clase_id].asignaciones.push(asignacion);
    });

    // Renderizar cada clase con sus asignaciones
    Object.values(clasesConAsignaciones).forEach(clase => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${clase.id}</td>
            <td>
                <strong>${clase.nombre}</strong><br>
                <small class="text-muted">
                    <i class="bi bi-calendar-week"></i> ${clase.dia} ${clase.hora}<br>
                    <i class="bi bi-currency-dollar"></i> $${clase.precio || '0'}<br>
                    <i class="bi bi-people"></i> ${clase.cantidad_alumnos} alumno(s)
                </small>
            </td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="verDetallesClase(${clase.id})" title="Ver detalles">
                    <i class="bi bi-eye"></i> Ver
                </button>
                <button class="btn btn-sm btn-warning" onclick="editarAsignacionPorClase(${clase.id})" title="Modificar asignación">
                    <i class="bi bi-pencil"></i> Modificar
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Si no hay asignaciones, mostrar mensaje
    if (Object.keys(clasesConAsignaciones).length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No hay asignaciones registradas</td></tr>';
    }
}

// Variables globales para vista de clase
let verClaseIdActual = null;

// Función para ver detalles de una clase con sus alumnos
function verDetallesClase(claseId) {
    const clase = clases.find(c => c.id === claseId);
    if (!clase) {
        mostrarMensaje('Clase no encontrada', 'error');
        return;
    }

    // Guardar ID actual para uso posterior
    verClaseIdActual = claseId;

    // Llenar información de la clase
    document.getElementById('verClaseNombre').textContent = clase.nombre;
    document.getElementById('verClaseDia').textContent = clase.dia;
    document.getElementById('verClaseHora').textContent = clase.hora;
    document.getElementById('verClasePrecio').textContent = clase.precio || '0';

    // Obtener alumnos asignados a esta clase
    const asignacionesDeClase = asignaciones.filter(a => a.clase_id === claseId);
    const alumnosDeClase = asignacionesDeClase.map(a => {
        const alumno = alumnos.find(al => al.id === a.alumno_id);
        return {
            ...alumno,
            fecha_inicio: a.fecha_inicio,
            estado: a.estado || 'Activa'
        };
    });

    // Actualizar contador
    document.getElementById('verClaseCantidadAlumnos').textContent = alumnosDeClase.length;

    // Llenar tabla de alumnos
    const tbody = document.getElementById('verClaseAlumnos');
    tbody.innerHTML = '';

    if (alumnosDeClase.length === 0) {
        document.getElementById('verClaseSinAlumnos').style.display = 'block';
    } else {
        document.getElementById('verClaseSinAlumnos').style.display = 'none';
        
        // Ordenar alumnos por apellido
        alumnosDeClase.sort((a, b) => {
            const apellidoA = a.apellido || a.nombre || '';
            const apellidoB = b.apellido || b.nombre || '';
            return apellidoA.localeCompare(apellidoB);
        });

        alumnosDeClase.forEach(alumno => {
            const tr = document.createElement('tr');
            const nombreCompleto = alumno.apellido 
                ? `${alumno.apellido}, ${alumno.nombre}`
                : alumno.nombre;
            
            tr.innerHTML = `
                <td>${nombreCompleto}</td>
                <td>${alumno.telefono || ''}</td>
                <td>${alumno.fecha_inicio}</td>
                <td>
                    <span class="badge bg-${alumno.estado === 'Activa' ? 'success' : 'secondary'}">
                        ${alumno.estado}
                    </span>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    // Abrir modal
    const modal = new bootstrap.Modal(document.getElementById('verClaseModal'));
    modal.show();
}

// Función para editar asignación por clase (reutiliza la funcionalidad existente)
function editarAsignacionPorClase(claseId) {
    // Cerrar modal de vista si está abierto
    const modalVista = bootstrap.Modal.getInstance(document.getElementById('verClaseModal'));
    if (modalVista) {
        modalVista.hide();
    }

    // Obtener información de la clase
    const clase = clases.find(c => c.id === claseId);
    if (!clase) {
        mostrarMensaje('Clase no encontrada', 'error');
        return;
    }

    // Configurar variables globales para edición
    claseSeleccionadaId = claseId;
    claseSeleccionadaNombre = `${clase.nombre} - ${clase.dia} ${clase.hora}`;
    
    // Obtener alumnos actualmente asignados a esta clase
    const alumnosAsignados = asignaciones
        .filter(a => a.clase_id === claseId)
        .map(a => a.alumno_id);
    
    alumnosSeleccionados = new Set(alumnosAsignados);

    // Cambiar el título del modal
    document.querySelector('#asignacionModal .modal-title').textContent = 'Modificar Asignación de Clase';

    // Mostrar información de la clase seleccionada
    document.getElementById('claseSeleccionadaNombre').textContent = claseSeleccionadaNombre;

    // Ocultar paso 1 y mostrar paso 2 directamente
    document.getElementById('paso1SeleccionClase').style.display = 'none';
    document.getElementById('paso2SeleccionAlumnos').style.display = 'block';
    document.getElementById('btnGuardarAsignacion').style.display = 'inline-block';

    // Establecer una fecha por defecto (hoy)
    const hoy = new Date().toISOString().split('T')[0];
    document.getElementById('asignacionFecha').value = hoy;

    // Cargar alumnos disponibles y seleccionados
    cargarAlumnosDisponibles();
    actualizarCuadriculaSeleccionados();

    // Abrir el modal de asignación
    const modal = new bootstrap.Modal(document.getElementById('asignacionModal'));
    modal.show();
}

// Mantener la función original para compatibilidad, pero redirigir a la nueva funcionalidad
async function editarAsignacion(id) {
    const asignacion = asignaciones.find(a => a.id === id);
    if (!asignacion) return;

    // Redirigir a la edición por clase
    editarAsignacionPorClase(asignacion.clase_id);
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

// Variables globales para asignación múltiple
let claseSeleccionadaId = null;
let claseSeleccionadaNombre = '';
let alumnosSeleccionados = new Set();

// Función para inicializar nueva asignación (limpia el estado anterior)
function nuevaAsignacion() {
    // Limpiar variables globales
    claseSeleccionadaId = null;
    claseSeleccionadaNombre = '';
    alumnosSeleccionados.clear();
    
    // Restaurar título del modal
    document.querySelector('#asignacionModal .modal-title').textContent = 'Asignación de Alumnos a Clase';
    
    // Limpiar información de clase seleccionada
    document.getElementById('claseSeleccionadaNombre').textContent = '';
    
    // Resetear formulario
    document.getElementById('asignacionFecha').value = '';
    document.getElementById('asignacionClase').value = '';
    document.getElementById('btnSeleccionarClase').disabled = true;
    
    // Mostrar paso 1 y ocultar paso 2
    document.getElementById('paso1SeleccionClase').style.display = 'block';
    document.getElementById('paso2SeleccionAlumnos').style.display = 'none';
    document.getElementById('btnGuardarAsignacion').style.display = 'none';
    
    // Limpiar cuadrícula de seleccionados
    document.getElementById('cuadriculaAlumnosSeleccionados').innerHTML = '';
    document.getElementById('contadorSeleccionados').textContent = '0';
    document.getElementById('mensajeSinSeleccion').style.display = 'block';
    
    // Actualizar select de clases para mostrar solo clases sin alumnos
    actualizarSelectClasesAsignacion();
    
    // Abrir el modal
    const modal = new bootstrap.Modal(document.getElementById('asignacionModal'));
    modal.show();
}

// Funciones para el nuevo flujo de asignación
function seleccionarClaseAsignacion() {
    const selectClase = document.getElementById('asignacionClase');
    const claseId = parseInt(selectClase.value);
    
    if (!claseId) {
        mostrarMensaje('Por favor seleccione una clase', 'error');
        return;
    }
    
    const clase = clases.find(c => c.id === claseId);
    if (!clase) {
        mostrarMensaje('Clase no encontrada', 'error');
        return;
    }
    
    // Guardar clase seleccionada
    claseSeleccionadaId = claseId;
    claseSeleccionadaNombre = `${clase.nombre} - ${clase.dia} ${clase.hora}`;
    
    // Actualizar UI
    document.getElementById('claseSeleccionadaNombre').textContent = claseSeleccionadaNombre;
    
    // Cambiar al paso 2
    document.getElementById('paso1SeleccionClase').style.display = 'none';
    document.getElementById('paso2SeleccionAlumnos').style.display = 'block';
    document.getElementById('btnGuardarAsignacion').style.display = 'inline-block';
    
    // Cargar alumnos disponibles
    cargarAlumnosDisponibles();
}

function volverPaso1() {
    // Limpiar selección
    claseSeleccionadaId = null;
    claseSeleccionadaNombre = '';
    alumnosSeleccionados.clear();
    
    // Volver al paso 1
    document.getElementById('paso2SeleccionAlumnos').style.display = 'none';
    document.getElementById('paso1SeleccionClase').style.display = 'block';
    document.getElementById('btnGuardarAsignacion').style.display = 'none';
    
    // Limpiar formulario
    document.getElementById('asignacionFecha').value = '';
    document.getElementById('asignacionClase').value = '';
    document.getElementById('btnSeleccionarClase').disabled = true;
}

function cargarAlumnosDisponibles() {
    const contenedor = document.getElementById('listaAlumnosDisponibles');
    const busqueda = document.getElementById('busquedaAlumnoAsignacion').value.trim().toLowerCase();
    
    // Obtener alumnos activos
    const alumnosActivos = alumnos.filter(a => a.activo === 1);
    
    // Filtrar por búsqueda (solo por apellido)
    let alumnosFiltrados = alumnosActivos;
    if (busqueda) {
        alumnosFiltrados = alumnosActivos.filter(alumno => {
            const apellido = alumno.apellido || '';
            return apellido.toLowerCase().includes(busqueda);
        });
    }
    
    // Ordenar alfabéticamente por apellido
    const alumnosOrdenados = alumnosFiltrados.sort((a, b) => {
        const apellidoA = a.apellido || a.nombre || '';
        const apellidoB = b.apellido || b.nombre || '';
        return apellidoA.localeCompare(apellidoB);
    });
    
    // Generar HTML
    contenedor.innerHTML = '';
    alumnosOrdenados.forEach(alumno => {
        const nombreCompleto = alumno.apellido 
            ? `${alumno.apellido}, ${alumno.nombre}`
            : alumno.nombre;
            
        const estaSeleccionado = alumnosSeleccionados.has(alumno.id);
        
        const divAlumno = document.createElement('div');
        divAlumno.className = `alumno-item p-2 mb-2 border rounded ${estaSeleccionado ? 'bg-primary text-white' : 'bg-light'}`;
        divAlumno.style.cursor = 'pointer';
        divAlumno.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <strong>${nombreCompleto}</strong>
                    <br>
                    <small>${alumno.telefono || ''}</small>
                </div>
                <div>
                    ${estaSeleccionado 
                        ? '<i class="bi bi-check-circle-fill text-success"></i>' 
                        : '<i class="bi bi-circle text-muted"></i>'}
                </div>
            </div>
        `;
        
        divAlumno.onclick = () => toggleSeleccionAlumno(alumno);
        contenedor.appendChild(divAlumno);
    });
    
    if (alumnosOrdenados.length === 0) {
        contenedor.innerHTML = '<div class="text-muted text-center py-3">No se encontraron alumnos</div>';
    }
}

function toggleSeleccionAlumno(alumno) {
    if (alumnosSeleccionados.has(alumno.id)) {
        alumnosSeleccionados.delete(alumno.id);
    } else {
        alumnosSeleccionados.add(alumno.id);
    }
    
    // Actualizar ambas listas
    cargarAlumnosDisponibles();
    actualizarCuadriculaSeleccionados();
}

function actualizarCuadriculaSeleccionados() {
    const cuadricula = document.getElementById('cuadriculaAlumnosSeleccionados');
    const contador = document.getElementById('contadorSeleccionados');
    const mensajeSinSeleccion = document.getElementById('mensajeSinSeleccion');
    
    contador.textContent = alumnosSeleccionados.size;
    
    if (alumnosSeleccionados.size === 0) {
        cuadricula.innerHTML = '';
        mensajeSinSeleccion.style.display = 'block';
        return;
    }
    
    mensajeSinSeleccion.style.display = 'none';
    
    // Obtener alumnos seleccionados
    const alumnosSeleccionadosArray = alumnos.filter(a => alumnosSeleccionados.has(a.id));
    
    // Generar cuadrícula
    cuadricula.innerHTML = '';
    alumnosSeleccionadosArray.forEach(alumno => {
        const nombreCompleto = alumno.apellido 
            ? `${alumno.apellido}, ${alumno.nombre}`
            : alumno.nombre;
            
        const col = document.createElement('div');
        col.className = 'col-md-6 col-lg-4';
        col.innerHTML = `
            <div class="card h-100">
                <div class="card-body p-2">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="card-title mb-1">${nombreCompleto}</h6>
                            <small class="text-muted">${alumno.telefono || ''}</small>
                        </div>
                        <button class="btn btn-sm btn-outline-danger" onclick="quitarAlumnoSeleccionado(${alumno.id})" title="Quitar">
                            <i class="bi bi-x"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        cuadricula.appendChild(col);
    });
}

function quitarAlumnoSeleccionado(alumnoId) {
    alumnosSeleccionados.delete(alumnoId);
    cargarAlumnosDisponibles();
    actualizarCuadriculaSeleccionados();
}

function filtrarAlumnosPorTexto() {
    cargarAlumnosDisponibles();
}

function limpiarBusquedaAlumnoAsignacion() {
    document.getElementById('busquedaAlumnoAsignacion').value = '';
    cargarAlumnosDisponibles();
}

// Modificar la función guardarAsignacion para manejar múltiples alumnos
async function guardarAsignacion() {
    const fecha = document.getElementById('asignacionFecha').value;
    
    if (!claseSeleccionadaId) {
        mostrarMensaje('Por favor seleccione una clase', 'error');
        return;
    }
    
    if (alumnosSeleccionados.size === 0) {
        mostrarMensaje('Por favor seleccione al menos un alumno', 'error');
        return;
    }
    
    if (!fecha) {
        mostrarMensaje('Por favor seleccione una fecha de inicio', 'error');
        return;
    }
    
    try {
        // Verificar si es edición o creación
        const asignacionesExistentes = asignaciones.filter(a => a.clase_id === claseSeleccionadaId);
        const esEdicion = asignacionesExistentes.length > 0;
        
        if (esEdicion) {
            // Modo edición: agregar nuevos y eliminar deseleccionados
            const alumnosActuales = new Set(asignacionesExistentes.map(a => a.alumno_id));
            
            // Alumnos a agregar (seleccionados pero no asignados)
            const alumnosAAgregar = Array.from(alumnosSeleccionados).filter(id => !alumnosActuales.has(id));
            
            // Alumnos a eliminar (asignados pero no seleccionados)
            const alumnosAEliminar = Array.from(alumnosActuales).filter(id => !alumnosSeleccionados.has(id));
            
            // Eliminar asignaciones que ya no se quieren
            for (const alumnoId of alumnosAEliminar) {
                const asignacionAEliminar = asignacionesExistentes.find(a => a.alumno_id === alumnoId);
                if (asignacionAEliminar) {
                    await hacerPeticion(`/asignaciones/${asignacionAEliminar.id}`, {
                        method: 'DELETE'
                    });
                }
            }
            
            // Agregar nuevas asignaciones
            for (const alumnoId of alumnosAAgregar) {
                const asignacion = {
                    alumno_id: alumnoId,
                    clase_id: claseSeleccionadaId,
                    fecha_inicio: fecha,
                    estado: 'Activa'
                };
                await hacerPeticion('/asignaciones', {
                    method: 'POST',
                    body: JSON.stringify(asignacion)
                });
            }
            
            const mensaje = alumnosAAgregar.length > 0 && alumnosAEliminar.length > 0
                ? `${alumnosAAgregar.length} alumno(s) agregado(s) y ${alumnosAEliminar.length} eliminado(s) exitosamente`
                : alumnosAAgregar.length > 0
                    ? `${alumnosAAgregar.length} alumno(s) agregado(s) exitosamente`
                    : `${alumnosAEliminar.length} alumno(s) eliminado(s) exitosamente`;
            
            mostrarMensaje(mensaje, 'success');
        } else {
            // Modo creación: crear todas las asignaciones
            const promesas = Array.from(alumnosSeleccionados).map(alumnoId => {
                const asignacion = {
                    alumno_id: alumnoId,
                    clase_id: claseSeleccionadaId,
                    fecha_inicio: fecha,
                    estado: 'Activa'
                };
                return hacerPeticion('/asignaciones', {
                    method: 'POST',
                    body: JSON.stringify(asignacion)
                });
            });
            
            await Promise.all(promesas);
            mostrarMensaje(`${alumnosSeleccionados.size} alumno(s) asignado(s) exitosamente a la clase`, 'success');
        }
        
        // Cerrar modal y recargar datos
        const modal = bootstrap.Modal.getInstance(document.getElementById('asignacionModal'));
        modal.hide();
        
        await cargarAsignaciones();
        
        // Actualizar el estado de las clases según si tienen alumnos
        await actualizarEstadoClases();
        
        // Resetear variables
        claseSeleccionadaId = null;
        claseSeleccionadaNombre = '';
        alumnosSeleccionados.clear();
        
    } catch (error) {
        console.error('Error al guardar asignaciones:', error);
        mostrarMensaje('Error al guardar las asignaciones', 'error');
    }
}

// Actualizar la función que maneja el cambio en el select de clases
document.addEventListener('DOMContentLoaded', function() {
    const selectClase = document.getElementById('asignacionClase');
    if (selectClase) {
        selectClase.addEventListener('change', function() {
            const btnSeleccionar = document.getElementById('btnSeleccionarClase');
            btnSeleccionar.disabled = !this.value;
        });
    }
});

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
