@echo off
setlocal
cd /d "%~dp0"
echo KBZ LED Mapper is available at http://127.0.0.1:8080/
echo Press Ctrl+C to stop the local server.
python -m http.server 8080 --bind 127.0.0.1 --directory "%~dp0dist"
