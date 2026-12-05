@echo off
REM =============================================================
REM  Project   : Dianping - Grade-3 Project Backend
REM  Name      : Ji Jianing
REM  StudentID : 24002120625
REM  Date      : 2026-12-04
REM  Model     : Trae
REM  Note      : This launcher is kept ASCII-only on purpose.
REM              cmd.exe has a known batch-parsing bug under
REM              chcp 65001 that breaks lines containing CJK
REM              characters. Keeping this file ASCII avoids any
REM              "not recognized" errors on double-click, while
REM              chcp 65001 still makes the Node server's Chinese
REM              console logs render correctly.
REM =============================================================

chcp 65001 >nul
cd /d "%~dp0backend"

echo ============================================
echo  Dianping Backend - Starting
echo  Working dir: %CD%
echo  Command: npm start  (== node src/app.js)
echo  URL: http://localhost:8625
echo ============================================
echo.

call npm start

echo.
echo [Backend exited] Press any key to close window...
pause >nul
