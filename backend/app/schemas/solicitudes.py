from pydantic import BaseModel, ConfigDict, Field
from typing import Annotated
from datetime import datetime


class SolicitudInput(BaseModel):
    """
    Cuerpo de entrada para POST /solicitudes.
    RN-03: id_autorizador obligatorio — la autorización debe quedar
    asociada a un responsable.
    """
    id_usuario: int
    id_ficha: int
    id_autorizador: int
    fecha_solicitud: datetime
    finalidad: str
    estado: Annotated[str, Field(max_length=30)] = "Pendiente"


class SolicitudResponse(SolicitudInput):
    model_config = ConfigDict(from_attributes=True)

    id_solicitud: int


class DetalleSolicitudInput(BaseModel):
    """
    Cuerpo de entrada para POST /solicitudes/{id}/detalles.
    RN-06: cantidad_entregada no puede superar existencia disponible
    (validado en servicio).
    """
    id_elemento: int
    cantidad_solicitada: Annotated[int, Field(ge=1)]
    cantidad_entregada: Annotated[int, Field(ge=0)] = 0


class DetalleSolicitudResponse(DetalleSolicitudInput):
    model_config = ConfigDict(from_attributes=True)

    id_detalle_solicitud: int
    id_solicitud: int
