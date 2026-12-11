from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.schemas.prestamos import (
    PrestamoInput, PrestamoResponse,
    DetallePrestamoInput, DetallePrestamoResponse,
)
from app.services import prestamos_service

router = APIRouter(prefix="/prestamos", tags=["Préstamos"])


@router.get("", response_model=list[PrestamoResponse])
def listar_prestamos(
    id_receptor: int | None = Query(default=None),
    estado: str | None = Query(default=None, max_length=30),
    db: Session = Depends(get_db),
):
    return prestamos_service.listar(db, id_receptor, estado)


@router.post("", response_model=PrestamoResponse)
def crear_prestamo(datos: PrestamoInput, db: Session = Depends(get_db)):
    return prestamos_service.crear(db, datos)


@router.post("/{id_prestamo}/detalles", response_model=DetallePrestamoResponse)
def agregar_detalle_prestamo(
    id_prestamo: int,
    datos: DetallePrestamoInput,
    db: Session = Depends(get_db),
):
    return prestamos_service.agregar_detalle(db, id_prestamo, datos)
