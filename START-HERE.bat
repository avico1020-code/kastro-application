@echo off
echo =========================================
echo Starting Kastro Application
echo =========================================
echo.
echo STEP 1: Starting Convex Dev Server...
echo Please keep this window open!
echo.
set PATH=%PATH%;C:\Users\avico\.bun\bin
cd /d "%~dp0"

REM Start Convex dev in a new window
start "Convex Dev Server" cmd /k "set PATH=%PATH%;C:\Users\avico\.bun\bin && cd /d "%~dp0" && bunx convex dev"

echo Waiting for Convex to initialize (10 seconds)...
timeout /t 10 /nobreak >nul

echo.
echo STEP 2: Starting Next.js Dev Server...
echo.

REM Start Next.js dev
bun run dev

pause
