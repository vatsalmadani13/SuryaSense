@echo off
title SuryaSense
set "PORT=3050"

rem Find Chrome. If it is not installed, the default browser is used.
set "CHROME="
for %%C in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%LocalAppData%\Google\Chrome\Application\chrome.exe") do if exist "%%~C" set "CHROME=%%~C"
if not defined CHROME echo Chrome was not found, so your default browser will open.
cd /d "%~dp0frontend" || (echo The frontend folder was not found next to this file. & pause & exit /b 1)

where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get it from https://nodejs.org and run this file again.
  pause
  exit /b 1
)

rem The trained model runs in its own small window. Without it, the website uses a simple formula.
set "MODEL_PORT=8050"
curl -s -o nul -m 5 http://127.0.0.1:%MODEL_PORT%/api/health
if errorlevel 1 (
  if exist "%~dp0ml\.venv\Scripts\python.exe" (
    echo Starting the model.
    start "SuryaSense model" /min /d "%~dp0backend" "%~dp0ml\.venv\Scripts\python.exe" -m uvicorn main:app --port %MODEL_PORT%
  ) else (
    echo The model is not set up yet. See "Run the model" in README.md. The website still works.
  )
)

rem If the website is already running, only open it.
curl -s -o nul -m 5 http://localhost:%PORT%/
if not errorlevel 1 (
  echo SuryaSense is already running. Opening it now.
  if defined CHROME (start "" "%CHROME%" "http://localhost:%PORT%") else (start "" "http://localhost:%PORT%")
  exit /b 0
)

if not exist "node_modules\vite" (
  echo First run: installing what the website needs. This can take a few minutes.
  call npm install
  if errorlevel 1 (echo The install did not work. Check your internet and try again. & pause & exit /b 1)
)

echo Starting SuryaSense at http://localhost:%PORT%
echo Chrome will open when it is ready.
echo Keep this window open. Close it to stop the website.
echo Close the small "SuryaSense model" window to stop the model.
echo.
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for($i=0;$i -lt 60;$i++){try{$null=Invoke-WebRequest -UseBasicParsing -TimeoutSec 20 http://localhost:%PORT%/; if($env:CHROME){Start-Process $env:CHROME http://localhost:%PORT%}else{Start-Process http://localhost:%PORT%}; break}catch{Start-Sleep 1}}"
call npm run dev
echo.
echo The website has stopped.
pause
