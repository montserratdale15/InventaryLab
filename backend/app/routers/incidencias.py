from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.schemas.incidencias import IncidenciaInput, IncidenciaResponse
from app.services import incidencias_service

router = APIRouter(prefix="/incidencias", tags=["Trazabilidad"])


@router.get("", response_model=list[IncidenciaResponse])
def listar_incidencias(
    id_elemento: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return incidencias_service.listar(db, id_elemento)


@router.post("", response_model=IncidenciaResponse)
def crear_incidencia(datos: IncidenciaInput, db: Session = Depends(get_db)):
    return incidencias_service.crear(db, datos)
