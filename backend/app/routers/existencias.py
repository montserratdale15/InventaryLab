from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.schemas.existencias import ExistenciaInput, ExistenciaResponse
from app.services import existencias_service

router = APIRouter(prefix="/existencias", tags=["Existencias"])


@router.get("", response_model=list[ExistenciaResponse])
def listar_existencias(
    id_elemento: int | None = Query(default=None),
    id_ubicacion: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return existencias_service.listar(db, id_elemento, id_ubicacion)


@router.post("", response_model=ExistenciaResponse)
def crear_existencia(datos: ExistenciaInput, db: Session = Depends(get_db)):
    return existencias_service.crear(db, datos)
