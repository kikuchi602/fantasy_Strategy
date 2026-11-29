@echo off
setlocal
powershell.exe -NoLogo -NoProfile -STA -ExecutionPolicy Bypass -File "%~dp0scripts\update-game-data.ps1" %*
set "update_exit=%errorlevel%"
pause
exit /b %update_exit%
