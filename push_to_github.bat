@echo off
echo Initializing Git repository...
git init

echo Configuring Git credentials...
git config user.email "tojii7057-byte@users.noreply.github.com"
git config user.name "tojii7057-byte"

echo Adding all project files...
git add .

echo Committing code...
git commit -m "Initial commit: AppForge AI Web Generator & Pro Workspace Dashboard"

echo Setting branch to main...
git branch -M main

echo Adding remote GitHub repository...
git remote remove origin 2>nul
git remote add origin https://github.com/tojii7057-byte/AppForge-AI.git

echo Pushing code to GitHub...
echo (If a browser window pops up, please log into your GitHub account)
git push -u origin main --force

echo Push complete!
pause
