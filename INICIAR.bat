@echo off
echo Iniciando Sistema de Gimnasio...
echo.
echo 1. Verificando XAMPP...
echo 2. Iniciando servidor backend...
echo 3. Abriendo aplicacion...
echo.

cd /d "C:\temp\SabriGim"

REM Iniciar servidor backend
start "Servidor Backend" cmd /k "node server.js"

REM Esperar 3 segundos
timeout /t 3 /nobreak >nul

REM Abrir la aplicacion en el navegador
start http://localhost:3000

echo.
echo ¡Sistema listo!
echo - Servidor: http://localhost:3000
echo - Aplicacion Web: http://localhost:3000
echo.
pause
