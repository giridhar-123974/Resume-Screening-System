@echo off
echo Starting Backend (FastAPI)...
start cmd /k "cd python && ..\venv\Scripts\activate && pip install -r requirements.txt && uvicorn mainFastApi:app --reload"

echo Starting Frontend (Next.js)...
start cmd /k "npm install && npm run dev"

echo Both servers are starting in new windows!
