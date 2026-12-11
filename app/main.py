"""
Punto de entrada de la aplicación InventaryLab.
Uvicorn: uvicorn app.main:app --reload --port 8000
Prefijo de todos los routers: /api/v1
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.db.base import Base, engine

# Importar modelos para que SQLAlchemy los registre antes de create_all
import app.models  # noqa: F401

from app.routers import (
    elementos,
    existencias,
    solicitudes,
    prestamos,
    devoluciones,
    movimientos,
    catalogos,
    incidencias,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Crear tablas en desarrollo (en producción usar Alembic)
    Base.metadata.create_all(bind=engine)
    yield


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.PROJECT_TITLE,
        version=settings.PROJECT_VERSION,
        description=settings.PROJECT_DESCRIPTION,
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    # ── CORS ──────────────────────────────────────────────────────────────────
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    # ── Manejadores de excepción de dominio ───────────────────────────────────
    register_exception_handlers(app)

    # ── Routers bajo /api/v1 ──────────────────────────────────────────────────
    PREFIX = settings.API_V1_PREFIX

    app.include_router(elementos.router,    prefix=PREFIX)
    app.include_router(existencias.router,  prefix=PREFIX)
    app.include_router(solicitudes.router,  prefix=PREFIX)
    app.include_router(prestamos.router,    prefix=PREFIX)
    app.include_router(devoluciones.router, prefix=PREFIX)
    app.include_router(movimientos.router,  prefix=PREFIX)
    app.include_router(catalogos.router,    prefix=PREFIX)
    app.include_router(incidencias.router,  prefix=PREFIX)

    return app


app = create_app()
