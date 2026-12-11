from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.db.base import Base, engine
import app.models  # noqa: F401 — registra todos los modelos en SQLAlchemy

from app.routers import (
    elementos, existencias, solicitudes, prestamos,
    devoluciones, movimientos, catalogos, incidencias,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title=settings.PROJECT_TITLE,
    version=settings.PROJECT_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_exception_handlers(app)

PREFIX = settings.API_V1_PREFIX
for router in [
    elementos.router, existencias.router, solicitudes.router,
    prestamos.router, devoluciones.router, movimientos.router,
    catalogos.router, incidencias.router,
]:
    app.include_router(router, prefix=PREFIX)
