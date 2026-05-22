@echo off
echo ========================================
echo    COMPLETE SYSTEM RESTART
echo ========================================

echo.
echo Step 1: Killing all Node.js processes...
taskkill /f /im node.exe 2>nul
timeout /t 2 >nul

echo.
echo Step 2: Clearing database...
cd Evalora-AI-main\server
node DEEP_FIX.js

echo.
echo Step 3: Verifying system...
node VERIFY_SYSTEM.js

echo.
echo Step 4: Starting server...
echo Starting server in 3 seconds...
timeout /t 3 >nul

start "Evalora Server" cmd /k "npm run dev"

echo.
echo Step 5: Starting client...
timeout /t 5 >nul
cd ..\client
start "Evalora Client" cmd /k "npm run dev"

echo.
echo ========================================
echo    SYSTEM RESTARTED SUCCESSFULLY!
echo ========================================
echo.
echo IMPORTANT: Clear your browser cache!
echo Press Ctrl+Shift+Delete and clear cached files
echo.
echo Then upload a new evaluation to test the fixes.
echo Expected: 37 questions, 70 marks
echo.
pause