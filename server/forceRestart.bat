@echo off
echo ========================================
echo FORCE RESTART - CLEARING ALL CACHES
echo ========================================

echo.
echo Step 1: Killing all Node processes...
taskkill /F /IM node.exe 2>nul
if %errorlevel% equ 0 (
    echo ✓ All Node processes killed
) else (
    echo ! No Node processes found
)

echo.
echo Step 2: Waiting 3 seconds...
timeout /t 3 /nobreak >nul

echo.
echo Step 3: Clearing Node cache...
if exist "%APPDATA%\npm-cache" (
    rd /s /q "%APPDATA%\npm-cache" 2>nul
    echo ✓ NPM cache cleared
)

echo.
echo Step 4: Starting server with --no-warnings flag...
echo Server will start in 2 seconds...
timeout /t 2 /nobreak >nul

node --no-warnings index.js

pause
