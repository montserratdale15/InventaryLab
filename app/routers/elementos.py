from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.schemas.elementos import ElementoInput, ElementoResponse
from app.services import elementos_service

router = APIRouter(prefix="/elementos", tags=["Elementos"])


@router.get("", response_model=list[ElementoResponse])
def listar_elementos(
    nombre: str | None = Query(default=None),
    id_categoria: int | None = Query(default=None),
    estado: str | None = Query(default=None, max_length=30),
    db: Session = Depends(get_db),
):
    return elementos_service.listar(db, nombre, id_categoria, estado)


@router.post("", response_model=ElementoResponse)
def crear_elemento(datos: ElementoInput, db: Session = Depends(get_db)):
    return elementos_service.crear(db, datos)


@router.get("/{id_elemento}", response_model=ElementoResponse)
def obtener_elemento(id_elemento: int, db: Session = Depends(get_db)):
    return elementos_service.obtener(db, id_elemento)


@router.put("/{id_elemento}", response_model=ElementoResponse)
def actualizar_elemento(
    id_elemento: int,
    datos: ElementoInput,
    db: Session = Depends(get_db),
):
    return elementos_service.actualizar(db, id_elemento, datos)
