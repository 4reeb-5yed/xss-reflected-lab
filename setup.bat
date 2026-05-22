@echo off
REM ============================================================
REM  setup.bat
REM  XSS Training Platform — HackoSquad Docker Lab
REM  Windows Automated Setup Script
REM
REM  USAGE:
REM    Double-click setup.bat  OR  run from Command Prompt
REM
REM  WHAT THIS SCRIPT DOES (in order):
REM    1. Checks that Docker Desktop is installed
REM    2. Checks that the Docker daemon is running
REM    3. Installs npm dependencies if needed (for local dev)
REM    4. Builds the Docker container image
REM    5. Starts the Docker container
REM    6. Waits for the platform to become healthy
REM    7. Prints the platform URL
REM
REM  RESULT:
REM    Platform runs at http://localhost:3000 — no further steps needed.
REM
REM  ⚠️  REQUIREMENT: Docker Desktop must be installed first.
REM     Download: https://www.docker.com/products/docker-desktop
REM ============================================================

REM ── Enable delayed variable expansion (needed for loop variables) ─────────
setlocal EnableDelayedExpansion

REM ── Set console title ────────────────────────────────────────────────────
title XSS Training Platform — Setup

REM ── Clear screen for clean output ────────────────────────────────────────
cls

REM ============================================================
REM  BANNER
REM ============================================================
echo.
echo  ================================================================
echo   XSS Training Platform — HackoSquad Docker Lab
echo   Windows Setup Script v1.0
echo  ================================================================
echo.
echo  This script will automatically build and start the XSS
echo  training platform inside a Docker container.
echo.
echo  Platform will be available at: http://localhost:3000
echo.
echo  ⚠️  EDUCATIONAL USE ONLY — Intentionally Vulnerable Platform
echo  ================================================================
echo.

REM ── Small pause so user can read the banner ──────────────────────────────
timeout /t 2 /nobreak >nul

REM ============================================================
REM  STEP 1: CHECK DOCKER IS INSTALLED
REM ============================================================
echo [1/5] Checking Docker installation...
echo.

REM  Try to find docker.exe in PATH using 'where' command.
REM  'where' returns exit code 0 if found, 1 if not.
where docker >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo  ❌ ERROR: Docker is not installed or not found in PATH.
    echo.
    echo  Docker Desktop is required to run this platform.
    echo.
    echo  Please download and install Docker Desktop:
    echo  https://www.docker.com/products/docker-desktop
    echo.
    echo  After installing Docker Desktop:
    echo    1. Start Docker Desktop
    echo    2. Wait for it to say "Docker Desktop is running" in the taskbar
    echo    3. Run this setup.bat again
    echo.
    goto :error_exit
)

REM  Confirm the docker binary found and show version
echo  ✅ Docker found:
docker --version 2>&1 | findstr /C:"Docker version"
if %ERRORLEVEL% NEQ 0 (
    echo     [could not read version — this is usually fine]
)
echo.

REM ============================================================
REM  STEP 2: CHECK DOCKER DAEMON IS RUNNING
REM ============================================================
echo [2/5] Checking Docker daemon is running...
echo.

REM  'docker info' communicates with the Docker daemon.
REM  If the daemon isn't running, it exits with a non-zero code.
REM  We suppress all output and only check the exit code.
docker info >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo  ❌ ERROR: Docker Desktop is installed but the daemon is not running.
    echo.
    echo  Please start Docker Desktop:
    echo    1. Open the Start Menu
    echo    2. Search for "Docker Desktop"
    echo    3. Click to open it
    echo    4. Wait for the Docker icon in the taskbar to stop animating
    echo       (it should show "Docker Desktop is running")
    echo    5. Run this setup.bat again
    echo.
    echo  TIP: Docker Desktop can take 30–60 seconds to fully start.
    echo.
    goto :error_exit
)

echo  ✅ Docker daemon is running.
echo.

REM ============================================================
REM  STEP 3: CHECK docker-compose IS AVAILABLE
REM ============================================================
echo [3/5] Checking docker-compose availability...
echo.

REM  Modern Docker Desktop includes "docker compose" (plugin, no hyphen).
REM  Older versions used standalone "docker-compose" (with hyphen).
REM  We check for both and set COMPOSE_CMD accordingly.

REM  First try the modern plugin-style command (Docker Desktop >= 2022)
docker compose version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    set COMPOSE_CMD=docker compose
    echo  ✅ docker compose ^(plugin^) available.
    echo.
    goto :compose_found
)

REM  Fall back to legacy standalone docker-compose
where docker-compose >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    set COMPOSE_CMD=docker-compose
    echo  ✅ docker-compose ^(standalone^) available.
    echo.
    goto :compose_found
)

REM  Neither found
echo  ❌ ERROR: docker-compose is not available.
echo.
echo  This usually means Docker Desktop is not properly installed.
echo.
echo  Solution:
echo    1. Reinstall Docker Desktop from https://www.docker.com/products/docker-desktop
echo    2. Make sure to use Docker Desktop version 4.x or newer
echo    3. Run this setup.bat again
echo.
goto :error_exit

:compose_found

REM ============================================================
REM  STEP 4: BUILD THE DOCKER IMAGE
REM ============================================================
echo [4/5] Building Docker image...
echo.
echo  This may take 1–3 minutes on first run (downloading Node.js image
echo  and installing npm packages). Subsequent builds are much faster.
echo.
echo  ─────────────────────────────────────────────────────────
echo  BUILD OUTPUT:
echo  ─────────────────────────────────────────────────────────

REM  Run docker compose build with --no-cache on first run to ensure fresh install.
REM  Errors from the build are shown directly in the console.
%COMPOSE_CMD% build --no-cache
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo  ─────────────────────────────────────────────────────────
    echo  ❌ ERROR: Docker build failed.
    echo.
    echo  Common causes:
    echo    - No internet connection (needed to download Node.js image)
    echo    - Port 3000 already in use on your machine
    echo    - Disk space too low
    echo    - Docker Desktop resource limits too low
    echo.
    echo  To retry: run setup.bat again, or run manually:
    echo    %COMPOSE_CMD% build --no-cache
    echo.
    goto :error_exit
)

echo.
echo  ─────────────────────────────────────────────────────────
echo  ✅ Docker image built successfully.
echo  ─────────────────────────────────────────────────────────
echo.

REM ============================================================
REM  STEP 5: START THE CONTAINER
REM ============================================================
echo [5/5] Starting the XSS Training Platform...
echo.

REM  -d flag runs the container in the background (detached mode).
REM  This means the terminal won't be blocked by container logs.
%COMPOSE_CMD% up -d
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo  ❌ ERROR: Could not start the container.
    echo.
    echo  Common causes:
    echo    - Port 3000 is already in use
    echo      (close anything running on port 3000 and try again)
    echo    - Docker Desktop is out of memory
    echo      (try increasing memory in Docker Desktop Settings → Resources)
    echo.
    echo  To see what's on port 3000, open Command Prompt and run:
    echo    netstat -aon ^| findstr :3000
    echo.
    echo  To retry: run setup.bat again, or run manually:
    echo    %COMPOSE_CMD% up -d
    echo.
    goto :error_exit
)

echo  ✅ Container started in background.
echo.

REM ============================================================
REM  WAIT FOR PLATFORM TO BECOME READY
REM ============================================================
echo  Waiting for platform to become ready...
echo  (This usually takes 5–10 seconds)
echo.

REM  Poll the /api/status endpoint until it responds with HTTP 200.
REM  We use curl (built into Windows 10/11) for the health check.
REM  Maximum wait: 30 seconds (15 attempts × 2 second intervals).

set MAX_ATTEMPTS=15
set ATTEMPT=0
set PLATFORM_READY=0

:wait_loop
set /a ATTEMPT+=1

REM  Use curl to check the health endpoint silently
REM  -s = silent mode, -o nul = discard body, -w %%{http_code} = print status code
for /f %%i in ('curl -s -o nul -w "%%{http_code}" http://localhost:3000/api/status 2^>nul') do (
    set HTTP_CODE=%%i
)

if "!HTTP_CODE!"=="200" (
    set PLATFORM_READY=1
    goto :platform_ready
)

if !ATTEMPT! GEQ %MAX_ATTEMPTS% (
    goto :timeout
)

REM  Not ready yet — wait 2 seconds and try again
<nul set /p "=  Attempt !ATTEMPT!/%MAX_ATTEMPTS% — waiting..."
timeout /t 2 /nobreak >nul
echo  retrying.
goto :wait_loop

:platform_ready
echo.
echo  ✅ Platform is ready!
echo.
goto :success

:timeout
echo.
echo  ⚠️  WARNING: Platform health check timed out after %MAX_ATTEMPTS% attempts.
echo.
echo  The container may still be starting up. Wait a few more seconds
echo  and then try opening http://localhost:3000 in your browser.
echo.
echo  If the page doesn't load, check container logs with:
echo    %COMPOSE_CMD% logs
echo.

REM ============================================================
REM  SUCCESS — PRINT PLATFORM URLS
REM ============================================================
:success
echo.
echo  ================================================================
echo   🎉 XSS Training Platform is RUNNING!
echo  ================================================================
echo.
echo   Open your browser and go to:
echo.
echo     🌐 Platform Home:    http://localhost:3000
echo.
echo     📋 Lab 1.1 — Reflected XSS:  http://localhost:3000/reflected
echo     📋 Lab 1.2 — DOM-Based XSS:  http://localhost:3000/dom
echo     📋 Lab 1.3 — Stored XSS:     http://localhost:3000/stored
echo.
echo  ================================================================
echo   USEFUL COMMANDS (run in Command Prompt or PowerShell):
echo  ================================================================
echo.
echo   View live logs:     %COMPOSE_CMD% logs -f
echo   Stop platform:      %COMPOSE_CMD% down
echo   Restart platform:   %COMPOSE_CMD% restart
echo   Rebuild platform:   %COMPOSE_CMD% up --build -d
echo.
echo  ================================================================
echo   ⚠️  REMINDER: INTENTIONALLY VULNERABLE
echo   This platform is for isolated educational use only.
echo   Do NOT expose port 3000 to a public or shared network.
echo  ================================================================
echo.

REM  Offer to open the browser automatically
echo  Would you like to open the platform in your browser now?
echo  Press Y then Enter to open, or just press Enter to skip.
echo.
set /p OPEN_BROWSER=  Your choice (Y/Enter): 

if /i "!OPEN_BROWSER!"=="Y" (
    echo.
    echo  Opening http://localhost:3000 in your default browser...
    start http://localhost:3000
    echo  ✅ Browser launched.
)

echo.
echo  Setup complete. You can close this window.
echo.
goto :end

REM ============================================================
REM  ERROR EXIT
REM ============================================================
:error_exit
echo.
echo  ================================================================
echo   ❌ Setup did not complete successfully.
echo.
echo   Please read the error message above, resolve the issue,
echo   and run setup.bat again.
echo.
echo   If you're stuck, check the docs/ folder:
echo     docs/ARCHITECTURE.md  — technical details
echo     docs/LAB-GUIDE.md     — student instructions
echo  ================================================================
echo.

:end
REM  Pause so the window stays open and the user can read the output
REM  (important when double-clicking the .bat from File Explorer)
echo  Press any key to exit...
pause >nul
endlocal
