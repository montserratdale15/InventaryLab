from pydantic import BaseModel, ConfigDict, Field
from typing import Annotated


class ExistenciaInput(BaseModel):
    """Cuerpo de entrada para POST /existencias. RN-06: cantidad >= 0."""
    id_elemento: int
    id_ubicacion: int
    cantidad_disponible: Annotated[int, Field(ge=0)]


class ExistenciaResponse(ExistenciaInput):
    model_config = ConfigDict(from_attributes=True)

    id_existencia: int
