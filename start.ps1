# InventaryLab — Arranca backend y frontend en paralelo
# Uso: desde la raíz del proyecto → .\start.ps1

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Iniciando Backend (FastAPI en :8000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; .venv\Scripts\Activate.ps1; uvicorn app.main:app --reload --port 8000"

Write-Host "Iniciando Frontend (Vite en :5173)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"

Write-Host ""
Write-Host "Backend:  http://localhost:8000/api/v1" -ForegroundColor Cyan
Write-Host "Swagger:  http://localhost:8000/docs"   -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173"         -ForegroundColor Green
