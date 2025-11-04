@echo off
echo Starting Notes Server...
cd server
start "Notes Server" cmd /k "npm start"

timeout /t 3 /nobreak > nul

echo Creating sample notes...
cd ..
node test-script.js

echo.
echo ========================================
echo   TESTING INSTRUCTIONS
echo ========================================
echo.
echo 1. Open these URLs in separate browser windows/tabs:
echo    - http://localhost:3000  (User 1)
echo    - http://localhost:3000  (User 2) 
echo    - http://localhost:3000  (User 3)
echo.
echo 2. In each window:
echo    - Click on "Meeting Notes" to open it
echo    - Start typing in different parts of the text
echo    - Watch real-time synchronization
echo.
echo 3. Test concurrent editing:
echo    - Type simultaneously in all windows
echo    - Add text at beginning, middle, and end
echo    - Delete text while others are typing
echo.
echo 4. Check status messages for:
echo    - Connection status
echo    - Version numbers
echo    - User join/leave notifications
echo.
echo Press any key to open browser windows...
pause > nul

start http://localhost:3000
timeout /t 1 /nobreak > nul
start http://localhost:3000
timeout /t 1 /nobreak > nul  
start http://localhost:3000

echo.
echo All browser windows opened!
echo Server is running - press Ctrl+C in server window to stop
pause