from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.schemas.devoluciones import DevolucionInput, DevolucionResponse
from app.services import devoluciones_service

router = APIRouter(prefix="/devoluciones", tags=["Devoluciones"])


@router.get("", response_model=list[DevolucionResponse])
def listar_devoluciones(
    id_detalle_prestamo: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return devoluciones_service.listar(db, id_detalle_prestamo)


@router.post("", response_model=DevolucionResponse)
def crear_devolucion(datos: DevolucionInput, db: Session = Depends(get_db)):
    return devoluciones_service.crear(db, datos)
