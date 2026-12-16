@echo off
chcp 65001 >nul
title env-sys unified entry (5176)
cd /d %~dp0

where node >nul 2>nul
if errorlevel 1 (
    echo.
    echo [ERROR] Node.js not found. Please install Node.js 18 or newer first.
    echo.
    pause
    exit /b
)

node "tools\dev-all.mjs"

echo.
echo All dev servers have stopped.
pause
