@echo off
setlocal
title BMS 360 Restaurant Preview
set "APP=%~dp0"
if not exist "%APP%\server.js" set "APP=D:\Lenovo\certora\bms360"
cd /d "%APP%" || goto missing
if not exist "server.js" goto missing
set "BMS_PORT=3611"
set "BMS_OPEN="
set "NODE=C:\Program Files\nodejs\node.exe"
if not exist "%NODE%" set "NODE=node"
echo Starting BMS 360. Keep this window open while using the restaurant preview.
"%NODE%" launch.js
if errorlevel 1 (
  echo Unable to start the local server. Opening the separate offline preview.
  start "" "%APP%\BMS360.html"
  pause
)
exit /b
:missing
echo Open this launcher in the bms360 folder alongside server.js.
pause
