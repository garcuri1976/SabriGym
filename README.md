# Sistema de Control de Gimnasio

Aplicación web completa para la gestión de gimnasio con base de datos MySQL, incluyendo gestión de alumnos, clases, asignaciones y pagos.

## Funcionalidades

### 1. Gestión de Alumnos
- **Registro completo**: Nombre, apellido, teléfono, email
- **Búsqueda avanzada**: Búsqueda por apellido y/o nombre
- **Paginación**: 12 registros por página
- **Edición y eliminación**: CRUD completo
- **Ordenamiento**: Por ID descendente (últimos primero)

### 2. Gestión de Clases
- **Administración de clases**: Nombre, día, hora, precio
- **Días con caracteres especiales**: Soporte completo para tildes (Miércoles, Sábado, etc.)
- **Búsqueda**: Por nombre de clase
- **Paginación**: 12 registros por página
- **Edición y eliminación**: CRUD completo

### 3. Gestión de Asignaciones
- **Inscripción de alumnos**: Asignación de alumnos a clases
- **Selector mejorado**: 
  - Búsqueda libre de texto de alumnos
  - Muestra "Apellido, Nombre" ordenado alfabéticamente
  - Alumno seleccionado queda marcado
- **Selector de clases**: Búsqueda por nombre, día u hora
- **Gestión completa**: Crear, editar, eliminar asignaciones

### 4. Gestión de Pagos
- **Control de pagos**: Registro por alumno y clase
- **Estados**: Pagado/Pendiente
- **Fechas**: Control de fechas de pago

## Características Técnicas

### Backend
- **Servidor**: Node.js con Express
- **Base de datos**: MySQL con charset UTF-8
- **API REST**: Endpoints para alumnos, clases, asignaciones y pagos
- **CORS**: Configurado para desarrollo local

### Frontend
- **HTML5**: Semántico y accesible
- **Bootstrap 5**: UI responsiva y moderna
- **JavaScript ES6+**: Lógica asíncrona con fetch API
- **Bootstrap Icons**: Iconos modernos

### Base de Datos
- **MySQL**: Base de datos relacional
- **Charset**: utf8mb4 para soporte completo de caracteres especiales
- **Tablas**: alumnos, clases, asignaciones, pagos

## Instalación y Configuración

### Prerrequisitos
- Node.js (versión 14 o superior)
- MySQL Server
- Navegador web moderno

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <url-del-repositorio>
   cd control-gimnasio
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar base de datos**
   - Crear base de datos `sabri_gimnasio`
   - Ejecutar el script `update_database.sql` para crear las tablas
   - Configurar el archivo `.env`:
     ```
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=tu_contraseña
     DB_NAME=sabri_gimnasio
     PORT=3000
     CORS_ORIGIN=http://localhost:3000
     ```

4. **Iniciar el servidor**
   ```bash
   node server.js
   ```

5. **Abrir la aplicación**
   - Navegar a `http://localhost:3000`
   - La aplicación se cargará automáticamente

## Estructura de Archivos

```
control-gimnasio/
|-- server.js                 # Servidor Node.js con Express
|-- index.html               # Interfaz principal
|-- script-simple.js         # Lógica del frontend
|-- .env                     # Variables de entorno
|-- package.json             # Dependencias del proyecto
|-- update_database.sql      # Script de base de datos
|-- fix_enum.sql            # Corrección de caracteres especiales
|-- README.md               # Este archivo
|-- INSTRUCCIONES.md        # Instrucciones detalladas
```

## Endpoints de la API

### Alumnos
- `GET /api/alumnos` - Listar todos los alumnos
- `POST /api/alumnos` - Crear nuevo alumno
- `PUT /api/alumnos/:id` - Actualizar alumno
- `DELETE /api/alumnos/:id` - Eliminar alumno (baja lógica)

### Clases
- `GET /api/clases` - Listar todas las clases
- `POST /api/clases` - Crear nueva clase
- `PUT /api/clases/:id` - Actualizar clase
- `DELETE /api/clases/:id` - Eliminar clase (baja lógica)

### Asignaciones
- `GET /api/asignaciones` - Listar todas las asignaciones
- `POST /api/asignaciones` - Crear nueva asignación
- `PUT /api/asignaciones/:id` - Actualizar asignación
- `DELETE /api/asignaciones/:id` - Eliminar asignación

### Pagos
- `GET /api/pagos` - Listar todos los pagos
- `POST /api/pagos` - Registrar nuevo pago
- `PUT /api/pagos/:id` - Actualizar pago
- `DELETE /api/pagos/:id` - Eliminar pago

## Características Especiales

### Búsqueda y Filtrado
- **Alumnos**: Búsqueda libre por apellido y/o nombre
- **Clases**: Búsqueda por nombre, día u hora
- **Resultados en tiempo real**: Sin necesidad de recargar página

### Paginación
- **12 registros por página** en todas las tablas principales
- **Navigación intuitiva**: Botones anterior/siguiente
- **Indicadores de página**: Página actual y total

### Soporte de Caracteres
- **UTF-8 completo**: Soporte para tildes y caracteres especiales
- **Días de la semana**: Miércoles, Sábado correctamente formateados
- **Nombres y apellidos**: Soporte completo para caracteres españoles

### Sincronización de Datos
- **Actualización automática**: Después de editar/eliminar, los datos se recargan desde la base de datos
- **Consistencia**: Los cambios se reflejan inmediatamente en la interfaz
- **Persistencia**: Todos los cambios se guardan permanentemente en MySQL

## Problemas Resueltos

### Edición de Clases
- **Problema**: Los cambios no persistían en la base de datos
- **Solución**: Corrección del ENUM de días con caracteres especiales
- **Resultado**: Edición completamente funcional

### Edición de Alumnos  
- **Problema**: El campo apellido no se actualizaba
- **Solución**: Incluir apellido en la consulta SQL de actualización
- **Resultado**: Edición completa de todos los campos

### Caracteres Especiales
- **Problema**: Errores con tildes en días de la semana
- **Solución**: Configuración charset utf8mb4 y corrección de ENUM
- **Resultado**: Soporte completo para caracteres españoles

## Compatibilidad

- **Navegadores**: Chrome, Firefox, Safari, Edge (versiones modernas)
- **Node.js**: 14+ 
- **MySQL**: 5.7+ con soporte utf8mb4

## Licencia

MIT License - Libre para uso comercial y personal

## Soporte

Para reportar problemas o solicitar mejoras, abrir un issue en el repositorio de GitHub.
