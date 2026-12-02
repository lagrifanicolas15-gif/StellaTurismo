@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo == Actualizando el codigo de Stella Turismo ==
echo (Los viajes, usuarios y copias en la carpeta "data" no se tocan.)
git pull --ff-only || (echo No se pudo actualizar. Revisa la conexion o si hay cambios locales. & pause & exit /b 1)
.venv\Scripts\python -m pip install -r server\requirements.txt >nul
echo.
echo Codigo actualizado. Reiniciando el servidor...
powershell -NoProfile -Command "try { Stop-ScheduledTask -TaskName StellaTurismo -ErrorAction Stop; Start-ScheduledTask -TaskName StellaTurismo; Write-Host 'Servidor reiniciado.' } catch { Write-Host 'No se pudo reiniciar solo (abri este archivo como administrador, o si usas Iniciar-servidor.bat cerralo y abrilo de nuevo).' }"
pause
