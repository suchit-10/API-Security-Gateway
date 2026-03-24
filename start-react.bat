@echo off
echo ========================================
echo   VaultProxy - React Dashboard
echo ========================================
echo.
echo Cleaning ports first...
call kill-ports.bat
echo.
echo Starting all services...
echo.

start "Backend API" cmd /k "npm run backend"
timeout /t 2 /nobreak >nul

start "Gateway Server" cmd /k "npm start"
timeout /t 2 /nobreak >nul

start "WebSocket Server" cmd /k "npm run ws-server"
timeout /t 2 /nobreak >nul

start "React Dashboard" cmd /k "npm run dashboard"
timeout /t 3 /nobreak >nul

echo.
echo ✅ All services started!
echo.
echo Opening dashboard in 5 seconds...
timeout /t 5 /nobreak >nul

start http://localhost:3001

echo.
echo ========================================
echo Services Running:
echo   Backend API:     http://localhost:4000
echo   Gateway:         http://localhost:3000
echo   WebSocket:       http://localhost:3002
echo   React Dashboard: http://localhost:3001
echo ========================================
echo.
echo Press any key to exit...
pause >nul
