from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.schemas.solicitudes import (
    SolicitudInput, SolicitudResponse,
    DetalleSolicitudInput, DetalleSolicitudResponse,
)
from app.services import solicitudes_service

router = APIRouter(prefix="/solicitudes", tags=["Solicitudes"])


@router.get("", response_model=list[SolicitudResponse])
def listar_solicitudes(
    id_usuario: int | None = Query(default=None),
    id_ficha: int | None = Query(default=None),
    estado: str | None = Query(default=None, max_length=30),
    db: Session = Depends(get_db),
):
    return solicitudes_service.listar(db, id_usuario, id_ficha, estado)


@router.post("", response_model=SolicitudResponse)
def crear_solicitud(datos: SolicitudInput, db: Session = Depends(get_db)):
    return solicitudes_service.crear(db, datos)


@router.post("/{id_solicitud}/detalles", response_model=DetalleSolicitudResponse)
def agregar_detalle_solicitud(
    id_solicitud: int,
    datos: DetalleSolicitudInput,
    db: Session = Depends(get_db),
):
    return solicitudes_service.agregar_detalle(db, id_solicitud, datos)
