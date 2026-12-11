from pydantic import BaseModel, ConfigDict, Field
from typing import Annotated
from datetime import datetime


class MovimientoInput(BaseModel):
    """
    Cuerpo de entrada para POST /movimientos.
    RN-05: auditado con usuario y fecha/hora.
    """
    id_usuario: int
    id_solicitud: int | None = None
    id_prestamo: int | None = None
    id_devolucion: int | None = None
    tipo_movimiento: Annotated[str, Field(max_length=30)]
    fecha_movimiento: datetime
    observaciones: str | None = None


class MovimientoResponse(MovimientoInput):
    model_config = ConfigDict(from_attributes=True)

    id_movimiento: int


class DetalleMovimientoInput(BaseModel):
    """Cuerpo de entrada para POST /movimientos/{id}/detalles."""
    id_elemento: int
    id_ubicacion_origen: int | None = None
    id_ubicacion_destino: int | None = None
    cantidad: Annotated[int, Field(ge=0)]


class DetalleMovimientoResponse(DetalleMovimientoInput):
    model_config = ConfigDict(from_attributes=True)

    id_detalle_movimiento: int
    id_movimiento: int
