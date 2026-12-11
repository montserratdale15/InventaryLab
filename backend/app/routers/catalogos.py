from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.schemas.catalogos import CategoriaResponse, UbicacionResponse
from app.services import catalogos_service

router = APIRouter(tags=["Catálogos"])


@router.get("/categorias", response_model=list[CategoriaResponse])
def listar_categorias(db: Session = Depends(get_db)):
    return catalogos_service.listar_categorias(db)


@router.get("/ubicaciones", response_model=list[UbicacionResponse])
def listar_ubicaciones(db: Session = Depends(get_db)):
    return catalogos_service.listar_ubicaciones(db)
