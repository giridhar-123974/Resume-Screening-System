@echo off
echo Starting Backend (FastAPI)...
start cmd /k "cd python && venv\Scripts\python.exe -m uvicorn mainFastApi:app --host 127.0.0.1 --port 8000 --reload"

echo Starting Frontend (Next.js)...
start cmd /k "npm run dev"

echo Both servers are starting in new windows!
