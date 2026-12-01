@echo off
title OMEGA Bridge (close this window to turn it off)
cd /d "%~dp0"
echo.
echo  OMEGA Bridge - lets OMEGA on your phone look at this PC, only when you tap Allow.
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo  [!] Node.js is not installed. Get the free "LTS" version at https://nodejs.org , install it, then double-click this file again.
  start https://nodejs.org
  pause
  exit /b
)
if exist "%~dp0cloudflared.exe" goto run
where cloudflared >nul 2>nul
if not errorlevel 1 goto run
echo  Your phone needs a free secure link to reach this PC (Cloudflare "cloudflared", no account needed).
set /p ANS= Install it now? Type Y and press Enter (or N to skip): 
if /i "%ANS%"=="Y" (
  winget install --id Cloudflare.cloudflared -e --accept-source-agreements --accept-package-agreements
  echo.
  echo  If it says "installed", close this window and double-click start-omega-bridge.bat again.
  pause
  exit /b
)
:run
node omega-bridge.js
pause
