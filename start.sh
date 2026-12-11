#!/bin/bash
# InventaryLab — Arranca backend y frontend en paralelo
# Uso: desde la raíz del proyecto → bash start.sh

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo -e "\033[0;36mIniciando Backend (FastAPI en :8000)...\033[0m"
cd "$ROOT/backend"
source .venv/Scripts/activate 2>/dev/null || source .venv/bin/activate
uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!

echo -e "\033[0;32mIniciando Frontend (Vite en :5173)...\033[0m"
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "Backend:  http://localhost:8000/api/v1"
echo "Swagger:  http://localhost:8000/docs"
echo "Frontend: http://localhost:5173"
echo ""
echo "Presiona Ctrl+C para detener ambos servidores."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
