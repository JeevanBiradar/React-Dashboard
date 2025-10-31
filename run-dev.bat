@echo off
echo Starting both frontend and backend development servers...
start cmd /k "cd /d %~dp0project && npm run dev"
start cmd /k "cd /d %~dp0backend && mvn spring-boot:run"
echo.
echo Both servers are starting in separate windows...
echo Frontend: http://localhost:5173
echo Backend: http://localhost:8080
pause
