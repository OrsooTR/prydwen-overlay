@echo off
rem Avvia l'overlay senza tenere aperta la finestra del terminale.
cd /d "%~dp0"
start "" "%~dp0node_modules\electron\dist\electron.exe" "%~dp0."
exit
