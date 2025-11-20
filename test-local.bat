@echo off
echo Testing EduStream Applications Locally...
echo.

echo Step 1: Testing Backend PHP Application
cd applications\backend-php
echo Starting PHP built-in server...
start /B php -S localhost:8080 -t public
timeout /t 3 /nobreak >nul

echo.
echo Step 2: Testing Backend API
curl -s http://localhost:8080/health
echo.
curl -s http://localhost:8080/api/region
echo.

echo Step 3: Testing Analytics Service
cd ..\analytics-service
echo Installing dependencies...
call npm install
echo Starting analytics service...
start /B npm start
timeout /t 3 /nobreak >nul

echo.
echo Step 4: Testing Analytics API
curl -s http://localhost:3001/health
echo.

echo Step 5: Testing Frontend
cd ..\frontend
echo Installing dependencies...
call npm install
echo Starting frontend...
start /B npm start
timeout /t 5 /nobreak >nul

echo.
echo Step 6: Opening frontend in browser
start http://localhost:3000

echo.
echo All services started! Check:
echo - Backend: http://localhost:8080/health
echo - Analytics: http://localhost:3001/health  
echo - Frontend: http://localhost:3000
echo.
echo Press any key to stop services...
pause >nul

echo Stopping services...
taskkill /F /IM php.exe >nul 2>&1
taskkill /F /IM node.exe >nul 2>&1
echo Services stopped.