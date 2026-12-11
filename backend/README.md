# InventaryLab — Backend

API REST construida con **Python 3.14 / FastAPI** para el Sistema de Gestión de
Inventarios, Préstamos y Trazabilidad de Recursos de Formación.

---

## Requisitos previos

- Python 3.14
- PostgreSQL 14+

---

## Instalación

```bash
cd backend
python3 -m venv .venv

# Windows PowerShell
.venv\Scripts\Activate.ps1

# Windows bash
source .venv/Scripts/activate

# 2. Instalar dependencias
pip install -r requirements.txt
```

---

## Variables de entorno

Copiar `.env.example` a `.env` y completar:

```bash
copy .env.example .env
```

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Cadena de conexión PostgreSQL | `postgresql+psycopg://user:pass@localhost:5432/inventarylab` |
| `ALLOWED_ORIGINS` | Orígenes CORS separados por coma | `http://localhost:3000` |

---

## Crear la base de datos

```sql
-- En psql o pgAdmin:
CREATE DATABASE inventarylab;
```

Las tablas se crean automáticamente al arrancar la app.

---

## Ejecución

```bash
uvicorn app.main:app --reload --port 8000
```

La API queda disponible en:

- **Base**: `http://localhost:8000/api/v1`
- **Swagger UI**: `http://localhost:8000/docs`

---

## Tests

```bash
pip install pytest httpx
pytest tests/ -v
```

---

## Árbol de carpetas

```
backend/
├── app/
│   ├── main.py                   ← Punto de entrada
│   ├── dependencies.py
│   ├── core/
│   │   ├── config.py
│   │   └── exceptions.py
│   ├── db/
│   │   └── base.py
│   ├── models/
│   ├── schemas/
│   ├── routers/
│   └── services/
├── tests/
│   └── test_smoke.py
├── .env.example
├── requirements.txt
└── README.md
```

---

## Reglas de negocio

| Regla | Dónde se aplica |
|---|---|
| **RN-01** Código de elemento único | `elementos_service.py` |
| **RN-02** No prestar elementos Prestado / Dañado / Dado de baja | `prestamos_service.py` |
| **RN-03** Autorización obligatoria (id_autorizador) | `solicitudes_service.py`, `prestamos_service.py` |
| **RN-04** Devolución con estado_fisico; actualiza estado del elemento | `devoluciones_service.py` |
| **RN-05** Auditoría de escrituras con usuario y timestamp | `auditoria_service.py` |
| **RN-06** Cantidad disponible nunca negativa | `existencias_service.py` |
