@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Servidor Stella Turismo
echo No cierres esta ventana: mientras este abierta, la pagina funciona.
.venv\Scripts\python server\app.py %*
pause
