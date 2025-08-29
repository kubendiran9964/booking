@echo off

REM Build script for PythonAnywhere deployment (Windows)

echo Installing Node.js dependencies...
npm install

echo Building Next.js application...
npm run build

echo Build completed! The 'out' directory contains your static site.
echo Upload the following files to PythonAnywhere:
echo - flask_app.py
echo - requirements.txt
echo - out/ directory (entire folder)
echo.
echo Then follow the PythonAnywhere setup instructions.

pause
