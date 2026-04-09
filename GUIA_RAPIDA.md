# Sistema de Control de Gimnasio - Guía Rápida

## Inicio Rápido

### Opción 1: Con el atajo (Recomendado)
1. **Doble clic** en `INICIAR.bat`
2. **Espera 3 segundos**
3. **Listo!** Se abre automáticamente

### Opción 2: Manual
1. **Inicia XAMPP** (Apache + MySQL)
2. **Abre terminal** en `C:\temp\SabriGim`
3. **Ejecuta:** `npm start`
4. **Abre:** `index-api.html`

## Requisitos Previos
- XAMPP corriendo (Apache + MySQL)
- Node.js instalado
- Base de datos `sabri_gimnasio` creada

## Datos de Acceso
- **Aplicación:** `index-api.html`
- **API:** http://localhost:3000
- **Base de datos:** sabri_gimnasio

## Funcionalidades
- Gestión de alumnos
- Gestión de clases y horarios
- Asignación de alumnos a clases
- Control de pagos
- Reportes y estadísticas

## Respaldo de Datos
### Base de datos MySQL
```bash
mysqldump -u root sabri_gimnasio > respaldo.sql
```

### Para restaurar
```bash
mysql -u root sabri_gimnasio < respaldo.sql
```

## Problemas Comunes

### "API: Desconectado"
- Verifica que XAMPP esté corriendo
- Revisa que el servidor backend esté iniciado
- Abre http://localhost:3000/api/alumnos para probar

### "Error de conexión MySQL"
- Asegúrate que MySQL esté iniciado en XAMPP
- Verifica que la base de datos exista

## Soporte
- Revisa el archivo `INSTRUCCIONES.md` para más detalles
- Los datos se guardan persistentemente en MySQL
