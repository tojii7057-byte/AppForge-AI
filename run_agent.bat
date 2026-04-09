@echo off
echo Setting up AppGenius dependencies...
pip install -r requirements.txt
echo.
echo Running AppGenius in Mock Mode...
python main.py --mock "a sample web app"
echo.
pause
