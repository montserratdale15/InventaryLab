from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.schemas.movimientos import (
    MovimientoInput, MovimientoResponse,
    DetalleMovimientoInput, DetalleMovimientoResponse,
)
from app.schemas.trazabilidad import TrazabilidadResponse
from app.schemas.elementos import ElementoResponse
from app.services import movimientos_service

router = APIRouter(tags=["Movimientos"])


@router.get("/movimientos", response_model=list[MovimientoResponse])
def listar_movimientos(
    id_elemento: int | None = Query(default=None),
    id_usuario: int | None = Query(default=None),
    tipo_movimiento: str | None = Query(default=None, max_length=30),
    db: Session = Depends(get_db),
):
    return movimientos_service.listar(db, id_elemento, id_usuario, tipo_movimiento)


@router.post("/movimientos", response_model=MovimientoResponse)
def crear_movimiento(datos: MovimientoInput, db: Session = Depends(get_db)):
    return movimientos_service.crear(db, datos)


@router.post(
    "/movimientos/{id_movimiento}/detalles",
    response_model=DetalleMovimientoResponse,
)
def agregar_detalle_movimiento(
    id_movimiento: int,
    datos: DetalleMovimientoInput,
    db: Session = Depends(get_db),
):
    return movimientos_service.agregar_detalle(db, id_movimiento, datos)


@router.get("/trazabilidad/{id_elemento}", response_model=TrazabilidadResponse)
def trazabilidad_elemento(id_elemento: int, db: Session = Depends(get_db)):
    elemento, movimientos = movimientos_service.trazabilidad_elemento(db, id_elemento)
    return TrazabilidadResponse(
        elemento=ElementoResponse.model_validate(elemento),
        movimientos=[MovimientoResponse.model_validate(m) for m in movimientos],
    )
