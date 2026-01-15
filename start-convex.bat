@echo off
echo Starting Convex dev server...
set PATH=%PATH%;C:\Users\avico\.bun\bin
cd /d "%~dp0"
bunx convex dev
