@echo off
echo Starting local web server on port 8080...
echo After the server starts, open your browser and navigate to: http://localhost:8080
cd generated_apps\demo-todo-app
start http://localhost:8080
python -m http.server 8080
