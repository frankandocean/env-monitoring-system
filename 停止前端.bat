@echo off
chcp 65001 >nul
title env-sys stop all dev servers
cd /d %~dp0

where node >nul 2>nul
if errorlevel 1 (
    echo.
    echo [ERROR] Node.js not found. Please install Node.js 18 or newer first.
    echo.
    pause
    exit /b
)

node "tools\stop-all.mjs"

echo.
pause
