@echo off
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org/ and try again.
  pause
  exit /b 1
)
echo Starting the Tucson Beverage Opportunity Scanner...
start "" http://127.0.0.1:4173
node src\server.js
pause
