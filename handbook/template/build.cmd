@echo off
setlocal
cd /d "%~dp0"
where typst >nul 2>nul
if errorlevel 1 (
  echo Typst CLI 0.15.1 is required and must be available on PATH.
  exit /b 1
)
typst compile --font-path "configuration" --package-cache-path "vendor\typst-packages" "main.typ" "main.pdf"
exit /b %ERRORLEVEL%
