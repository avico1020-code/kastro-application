@echo off
echo Starting Next.js dev server...
set PATH=%PATH%;C:\Users\avico\.bun\bin
cd /d "%~dp0"
bun run dev
