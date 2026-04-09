# Instrucciones para Subir a GitHub

## Repositorio Destino
**URL:** https://github.com/arcuri1976/SabriGym.git

## Pasos Detallados

### 1. Instalar Git (si no lo tienes)
- Descargar desde: https://git-scm.com/download/win
- Instalar con las opciones por defecto
- Reiniciar el sistema si es necesario

### 2. Abrir Git Bash
- Buscar "Git Bash" en el menú de inicio
- O usar PowerShell/Command Prompt

### 3. Navegar al proyecto
```bash
cd C:\temp\SabriGim
```

### 4. Inicializar repositorio Git
```bash
git init
git add .
git commit -m "Sistema de gestión de gimnasio v1.0 - Funcionalidades completas"
```

### 5. Configurar repositorio remoto
```bash
git remote add origin https://github.com/arcuri1976/SabriGym.git
git branch -M main
```

### 6. Subir a GitHub
```bash
git push -u origin main
```

## Si pide credenciales
- **Username:** arcuri1976
- **Password:** Tu token de acceso personal de GitHub

### Para crear un token de acceso personal:
1. Ir a https://github.com/settings/tokens
2. Click en "Generate new token (classic)"
3. Seleccionar scopes: `repo` (full control of private repositories)
4. Generar y copiar el token
5. Usar el token como contraseña

## Archivos que se subirán
✅ `server.js` - Servidor Node.js con Express  
✅ `index.html` - Interfaz principal  
✅ `script-simple.js` - Lógica del frontend  
✅ `package.json` - Dependencias del proyecto  
✅ `update_database.sql` - Script de base de datos  
✅ `fix_enum.sql` - Corrección de caracteres especiales  
✅ `README.md` - Documentación completa  
✅ `.gitignore` - Exclusiones de Git  
✅ `INSTRUCCIONES.md` - Instrucciones detalladas  

## Archivos que NO se subirán (gracias a .gitignore)
❌ `.env` - Variables de entorno (sensible)  
❌ `node_modules/` - Dependencias de Node.js  
❌ Archivos temporales y logs  
❌ Archivos de prueba  

## Verificación
Después de subir, puedes verificar en:
https://github.com/arcuri1976/SabriGym

## Notas Finales
- El README.md está completamente actualizado con todas las funcionalidades
- El .gitignore protege tus credenciales y archivos sensibles
- Todos los problemas de persistencia de datos están resueltos
- La aplicación está lista para producción

## Si tienes problemas
1. Verifica que Git esté instalado: `git --version`
2. Verifica conexión: `ping github.com`
3. Revisa las credenciales de GitHub
4. Asegúrate estar en el directorio correcto: `pwd`
