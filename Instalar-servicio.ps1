# Deja el servidor de Stella Turismo arrancando solo cuando se prende la computadora,
# aunque nadie inicie sesión, y lo reinicia si se cae.
# Ejecutar en PowerShell COMO ADMINISTRADOR:   powershell -ExecutionPolicy Bypass -File .\Instalar-servicio.ps1
$ErrorActionPreference = 'Stop'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$py  = Join-Path $dir '.venv\Scripts\python.exe'
if (-not (Test-Path $py)) { throw 'Primero corré Instalar.bat' }

$action    = New-ScheduledTaskAction -Execute $py -Argument "`"$dir\server\app.py`"" -WorkingDirectory $dir
$trigger   = New-ScheduledTaskTrigger -AtStartup
$settings  = New-ScheduledTaskSettingsSet -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) `
               -ExecutionTimeLimit ([TimeSpan]::Zero) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
# Corre con tu usuario pero SIN permisos de administrador (RunLevel Limited), aunque nadie haya iniciado sesión.
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType S4U -RunLevel Limited

Register-ScheduledTask -TaskName 'StellaTurismo' -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null
Start-ScheduledTask -TaskName 'StellaTurismo'
Write-Host 'Listo: el servidor quedó instalado y andando (tarea "StellaTurismo").'
Write-Host 'Para reiniciarlo: Stop-ScheduledTask -TaskName StellaTurismo; Start-ScheduledTask -TaskName StellaTurismo  (Actualizar.bat ya lo hace)'
