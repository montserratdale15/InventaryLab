# InventaryLab — Backend

API REST construida con **Python 3.11+ / FastAPI** para el Sistema de Gestión de
Inventarios, Préstamos y Trazabilidad de Recursos de Formación.

---

## Requisitos previos

| Herramienta | Versión mínima |
|---|---|
| Python | 3.11 |
| PostgreSQL | 14 |
| pip | 23 |

---

## Instalación

```bash
# 1. Crear entorno virtual
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# Linux / macOS
source .venv/bin/activate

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
| `DATABASE_URL` | Cadena de conexión PostgreSQL | `postgresql://user:pass@localhost:5432/inventarylab` |
| `SECRET_KEY` | Clave para firmar tokens (futuro JWT) | cadena aleatoria larga |
| `ALLOWED_ORIGINS` | Orígenes CORS separados por coma | `http://localhost:3000` |

---

## Crear la base de datos

```sql
-- En psql o pgAdmin:
CREATE DATABASE inventarylab;
```

Las tablas se crean automáticamente al arrancar en modo desarrollo
(`Base.metadata.create_all` en el lifespan de FastAPI).

Para producción, usa Alembic:

```bash
alembic upgrade head
```

---

## Ejecución

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

La API queda disponible en:

- **Base**: `http://localhost:8000/api/v1`
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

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
│   ├── __init__.py
│   ├── main.py                   ← Punto de entrada Uvicorn
│   ├── dependencies.py           ← Inyección de sesión DB
│   ├── core/
│   │   ├── config.py             ← Settings (pydantic-settings)
│   │   └── exceptions.py         ← Excepciones de dominio + handlers
│   ├── db/
│   │   └── base.py               ← Engine + SessionLocal + Base
│   ├── models/                   ← Modelos SQLAlchemy (una tabla por archivo)
│   │   ├── roles.py
│   │   ├── usuarios.py
│   │   ├── fichas_formacion.py
│   │   ├── categorias.py
│   │   ├── ubicaciones.py
│   │   ├── elementos.py
│   │   ├── existencias.py
│   │   ├── solicitudes.py
│   │   ├── prestamos.py
│   │   ├── devoluciones.py
│   │   ├── movimientos.py
│   │   ├── incidencias.py
│   │   └── auditoria.py
│   ├── schemas/                  ← Schemas Pydantic (Input + Response)
│   │   ├── elementos.py
│   │   ├── existencias.py
│   │   ├── solicitudes.py
│   │   ├── prestamos.py
│   │   ├── devoluciones.py
│   │   ├── movimientos.py
│   │   ├── catalogos.py
│   │   ├── incidencias.py
│   │   └── trazabilidad.py
│   ├── routers/                  ← Endpoints FastAPI
│   │   ├── elementos.py
│   │   ├── existencias.py
│   │   ├── solicitudes.py
│   │   ├── prestamos.py
│   │   ├── devoluciones.py
│   │   ├── movimientos.py        ← incluye /trazabilidad
│   │   ├── catalogos.py
│   │   └── incidencias.py
│   └── services/                 ← Lógica de negocio y auditoría
│       ├── auditoria_service.py
│       ├── elementos_service.py
│       ├── existencias_service.py
│       ├── solicitudes_service.py
│       ├── prestamos_service.py
│       ├── devoluciones_service.py
│       ├── movimientos_service.py
│       ├── catalogos_service.py
│       └── incidencias_service.py
├── tests/
│   └── test_smoke.py
├── .env.example
├── alembic.ini
├── requirements.txt
└── README.md
```

---

## Reglas de negocio implementadas

| Regla | Dónde se aplica |
|---|---|
| **RN-01** Código de elemento único | `elementos_service.py` → `_verificar_codigo_unico` |
| **RN-02** No prestar elementos Prestado / Dañado / Dado de baja | `prestamos_service.py` → `agregar_detalle` |
| **RN-03** Autorización obligatoria (id_autorizador) | `solicitudes_service.py`, `prestamos_service.py` |
| **RN-04** Devolución con estado_fisico; actualiza estado del elemento | `devoluciones_service.py` |
| **RN-05** Auditoría de escrituras con usuario y timestamp | `auditoria_service.py`, llamado desde todos los services |
| **RN-06** Cantidad disponible nunca negativa | Schema Pydantic (`ge=0`) + `existencias_service.ajustar_cantidad` |
