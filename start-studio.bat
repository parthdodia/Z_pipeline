@echo off
rem LoreScroll Studios: double-click to start. Runs on this PC only (http://127.0.0.1:4000).
rem Close this window to stop Studio.
setlocal
cd /d "%~dp0"
title LoreScroll Studios

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node 24 and try again.
  pause
  exit /b 1
)

if not exist "ui\node_modules\" (
  echo Installing Studio dependencies into ui\node_modules ...
  pushd ui
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    popd
    echo npm install failed.
    pause
    exit /b 1
  )
  popd
)

rem Builds ui\dist if it is missing or older than ui\src, starts the server, opens the browser.
rem If Studio is already running it just opens the browser.
node ui\server\launch.mjs --open
if errorlevel 1 pause
endlocal
