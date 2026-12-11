from pydantic import BaseModel, ConfigDict, Field
from typing import Annotated


class ElementoInput(BaseModel):
    """Cuerpo de entrada para POST /elementos y PUT /elementos/{id}."""
    id_categoria: int
    # RN-01: unicidad del código se valida en la capa de servicio
    codigo: Annotated[str, Field(max_length=50)]
    nombre: Annotated[str, Field(max_length=150)]
    descripcion: str | None = None
    tipo_elemento: Annotated[str, Field(max_length=30)]
    estado: Annotated[str, Field(max_length=30)] = "Disponible"


class ElementoResponse(ElementoInput):
    model_config = ConfigDict(from_attributes=True)

    id_elemento: int
