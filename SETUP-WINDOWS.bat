@echo off
title ChatGPT AI - Gemini Setup
cd /d "%~dp0"
echo Buat key di https://aistudio.google.com/apikey
echo Jangan bagikan API Key kepada siapa pun.
set /p KEY=Paste Gemini API Key (AQ... atau AIza...):
if "%KEY%"=="" (echo API Key kosong.&pause&exit /b 1)
> .env echo GEMINI_API_KEY=%KEY%
call npm install
if errorlevel 1 (echo Instalasi gagal. Periksa koneksi internet dan Node.js.&pause&exit /b 1)
echo.
echo Setup selesai. Menjalankan website...
call npm start
pause
