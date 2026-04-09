# Sistema de Control de Gimnasio con MySQL

## 📋 Requisitos Previos

### 1. MySQL Server
- Asegúrate de tener MySQL instalado en tu sistema
- Descarga desde: https://dev.mysql.com/downloads/mysql/
- Durante la instalación, anota tu contraseña de root

### 2. Node.js
- Descarga e instala Node.js desde: https://nodejs.org/
- Esto incluye npm (Node Package Manager)

## 🚀 Instalación y Configuración

### Paso 1: Configurar la Base de Datos

1. **Abre MySQL Command Line Client** (o tu cliente MySQL preferido)
2. **Inicia sesión** con tu usuario root:
   ```sql
   mysql -u root -p
   ```
3. **Ejecuta el script de la base de datos**:
   ```sql
   source C:/temp/SabriGim/database.sql
   ```
   
   O copia y pega el contenido del archivo `database.sql` directamente en el cliente MySQL.

### Paso 2: Configurar el Backend

1. **Abre una terminal** en la carpeta del proyecto:
   ```bash
   cd C:\temp\SabriGim
   ```

2. **Instala las dependencias**:
   ```bash
   npm install
   ```

3. **Configura las credenciales de MySQL**:
   - Abre el archivo `.env`
   - Modifica `DB_PASSWORD` con tu contraseña de MySQL:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=tu_contraseña_aquí
   DB_NAME=sabri_gimnasio
   ```

### Paso 3: Iniciar el Servidor Backend

1. **Inicia el servidor**:
   ```bash
   npm start
   ```
   
   O para desarrollo (se reinicia automáticamente al guardar cambios):
   ```bash
   npm run dev
   ```

2. **Verifica que el servidor está corriendo**:
   - Deberías ver: `Servidor corriendo en http://localhost:3000`
   - Abre en tu navegador: http://localhost:3000/api/alumnos
   - Deberías ver datos JSON de ejemplo

### Paso 4: Usar la Aplicación

1. **Abre la aplicación web**:
   - Abre el archivo `index-api.html` en tu navegador
   - O accede a: file:///C:/temp/SabriGim/index-api.html

2. **Verifica la conexión**:
   - En la parte superior derecha debería decir "MySQL" y "API: Conectado"
   - Si dice "Desconectado", revisa que el backend esté corriendo

## 📁 Estructura del Proyecto

```
SabriGim/
├── database.sql          # Script para crear la base de datos
├── package.json          # Dependencias de Node.js
├── server.js             # Servidor backend con Express
├── .env                  # Configuración de la base de datos
├── index-api.html        # Interfaz web que conecta con MySQL
├── script-api.js         # Lógica JavaScript para la API
├── styles.css            # Estilos CSS
├── index.html            # Versión con LocalStorage (sin servidor)
├── script.js             # Versión LocalStorage
└── README.md             # Documentación
```

## 🔧 API Endpoints

### Alumnos
- `GET /api/alumnos` - Obtener todos los alumnos
- `POST /api/alumnos` - Crear nuevo alumno
- `PUT /api/alumnos/:id` - Actualizar alumno
- `DELETE /api/alumnos/:id` - Eliminar alumno

### Clases
- `GET /api/clases` - Obtener todas las clases
- `POST /api/clases` - Crear nueva clase
- `PUT /api/clases/:id` - Actualizar clase
- `DELETE /api/clases/:id` - Eliminar clase

### Asignaciones
- `GET /api/asignaciones` - Obtener todas las asignaciones
- `POST /api/asignaciones` - Crear nueva asignación
- `PUT /api/asignaciones/:id` - Actualizar asignación
- `DELETE /api/asignaciones/:id` - Eliminar asignación

### Pagos
- `GET /api/pagos` - Obtener todos los pagos
- `POST /api/pagos` - Crear nuevo pago
- `PUT /api/pagos/:id` - Actualizar pago
- `DELETE /api/pagos/:id` - Eliminar pago

### Reportes
- `GET /api/reportes/pagos-pendientes` - Pagos pendientes
- `GET /api/reportes/alumnos-por-clase/:claseId` - Alumnos por clase

## 🛠️ Solución de Problemas

### Error de conexión a MySQL
1. Verifica que MySQL esté instalado y corriendo
2. Revisa la contraseña en el archivo `.env`
3. Asegúrate de que la base de datos `sabri_gimnasio` exista

### Error "Cannot GET /api/alumnos"
1. Asegúrate de que el servidor backend esté corriendo
2. Verifica que esté en el puerto 3000
3. Revisa la consola del servidor para ver errores

### Datos no se muestran
1. Verifica la conexión en la interfaz web (debe decir "Conectado")
2. Abre la consola del navegador (F12) para ver errores
3. Revisa que el backend esté funcionando correctamente

## 📊 Datos de Ejemplo

El sistema incluye datos de ejemplo:
- 5 alumnos preregistrados
- 6 clases con diferentes horarios
- Asignaciones de ejemplo
- Pagos de ejemplo

## 💾 Respaldo de Datos

Para respaldar tu base de datos MySQL:
```bash
mysqldump -u root -p sabri_gimnasio > respaldo.sql
```

Para restaurar:
```bash
mysql -u root -p sabri_gimnasio < respaldo.sql
```

## 🔄 Versiones Disponibles

1. **Versión MySQL** (`index-api.html`): Requiere servidor backend
2. **Versión LocalStorage** (`index.html`): Funciona sin servidor, datos guardados en navegador

Ambas versiones tienen la misma interfaz y funcionalidades.
