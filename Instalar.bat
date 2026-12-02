@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo == Instalando lo necesario para el servidor de Stella Turismo ==
if not exist .venv (
  python -m venv .venv || (echo No se encontro Python. Instalalo desde python.org y volve a probar. & pause & exit /b 1)
)
.venv\Scripts\python -m pip install --upgrade pip >nul
.venv\Scripts\python -m pip install -r server\requirements.txt || (echo Fallo la instalacion. & pause & exit /b 1)
echo.
echo Listo. Ahora crea tu usuario con Crear-usuario.bat
pause
