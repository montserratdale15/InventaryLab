from pydantic import BaseModel, ConfigDict, Field
from typing import Annotated
from datetime import datetime


class IncidenciaInput(BaseModel):
    id_elemento: int
    id_usuario: int
    tipo_incidencia: Annotated[str, Field(max_length=30)]
    descripcion: str | None = None
    fecha_registro: datetime
    estado: Annotated[str, Field(max_length=30)] = "Registrada"


class IncidenciaResponse(IncidenciaInput):
    model_config = ConfigDict(from_attributes=True)

    id_incidencia: int
