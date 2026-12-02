@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem Guarda una copia comprimida de la carpeta data (viajes, usuarios, copias) en "respaldos".
rem Copiá esa carpeta a un pendrive o a la nube cada tanto: si la computadora se rompe, con eso recuperás todo.
if not exist respaldos mkdir respaldos
powershell -NoProfile -Command "$f = 'respaldos\stella-data-' + (Get-Date -Format 'yyyy-MM-dd_HHmm') + '.zip'; Compress-Archive -Path data\* -DestinationPath $f -Force; Write-Host ('Respaldo guardado en ' + $f)"
pause
