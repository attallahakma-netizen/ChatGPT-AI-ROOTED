@echo off
if not exist .env (echo Jalankan SETUP-WINDOWS.bat dulu.&pause&exit /b 1)
if not exist node_modules call npm install
start "" http://localhost:3000
call npm start
pause
