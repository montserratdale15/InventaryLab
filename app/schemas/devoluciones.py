from pydantic import BaseModel, ConfigDict, Field
from typing import Annotated
from datetime import datetime


class DevolucionInput(BaseModel):
    """
    Cuerpo de entrada para POST /devoluciones.
    RN-04: registra fecha, estado_fisico y observaciones.
    La disponibilidad/estado del elemento se actualiza en el servicio.
    """
    id_detalle_prestamo: int
    fecha_devolucion: datetime
    estado_fisico: Annotated[str, Field(max_length=30)]
    observaciones: str | None = None


class DevolucionResponse(DevolucionInput):
    model_config = ConfigDict(from_attributes=True)

    id_devolucion: int
