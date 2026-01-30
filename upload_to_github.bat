@echo off
echo ========================================
echo Gym Management System - GitHub Upload
echo ========================================
echo.

REM Navigate to project directory
cd /d "%~dp0"

echo Step 1: Checking Git status...
git status
echo.

echo Step 2: Adding all files...
git add .
echo.

echo Step 3: Creating initial commit...
git commit -m "Initial commit: Gym Management System MVP - Complete FastAPI backend with Next.js frontend - MySQL database schema and Docker setup - Comprehensive documentation - Team environment configuration - Version 0.1.0 MVP ready for Sprint 1"
echo.

echo Step 4: Adding remote repository...
git remote add origin https://github.com/CodeGloFix/GymSytemManager.git 2>nul
echo Remote repository configured
echo.

echo Step 5: Pushing to GitHub...
echo You will be prompted for GitHub credentials...
echo Use your username and Personal Access Token
echo.
git push -u origin main
echo.

if %ERRORLEVEL% NEQ 0 (
    echo ========================================
    echo ERROR: Push failed!
    echo ========================================
    echo.
    echo Possible reasons:
    echo 1. Repository might already exist with content
    echo 2. Authentication failed
    echo 3. Remote already exists
    echo.
    echo Try these solutions:
    echo.
    echo If repository has existing content:
    echo   git pull origin main --allow-unrelated-histories
    echo   git push -u origin main
    echo.
    echo If remote already exists:
    echo   git remote remove origin
    echo   Then run this script again
    echo.
    echo If authentication failed:
    echo   Use Personal Access Token instead of password
    echo   Generate at: https://github.com/settings/tokens
    echo.
    pause
    exit /b 1
)

echo ========================================
echo SUCCESS! Project uploaded to GitHub
echo ========================================
echo.
echo Repository URL:
echo https://github.com/CodeGloFix/GymSytemManager
echo.
echo Next steps:
echo 1. Visit the repository URL
echo 2. Verify all files are present
echo 3. Share with team members
echo 4. Start Sprint 1 development
echo.
echo Team members should now:
echo   git clone https://github.com/CodeGloFix/GymSytemManager.git
echo   Follow TEAM_SETUP.md for environment setup
echo.
pause
