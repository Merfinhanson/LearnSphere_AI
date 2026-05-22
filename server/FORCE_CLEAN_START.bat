@echo off
echo Starting complete system cleanup and fresh evaluation...

echo.
echo Step 1: Stopping any running server processes...
taskkill /f /im node.exe 2>nul
timeout /t 2 >nul

echo.
echo Step 2: Cleaning up evaluation data...
node DEEP_FIX.js

echo.
echo Step 3: Installing dependencies...
call npm install

echo.
echo Step 4: Starting server...
echo Server will start in 3 seconds...
timeout /t 3 >nul
npm run dev

pause