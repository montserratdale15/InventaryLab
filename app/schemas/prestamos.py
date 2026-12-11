from pydantic import BaseModel, ConfigDict, Field, model_validator
from typing import Annotated
from datetime import datetime


class PrestamoInput(BaseModel):
    """
    Cuerpo de entrada para POST /prestamos.
    - RN-02: estado del elemento se valida en servicio (Disponible requerido).
    - Fecha devolución prevista no puede preceder a fecha préstamo.
    """
    id_entregador: int
    id_receptor: int
    id_autorizador: int
    fecha_prestamo: datetime
    fecha_devolucion_prevista: datetime
    estado: Annotated[str, Field(max_length=30)] = "Pendiente"

    @model_validator(mode="after")
    def fecha_devolucion_no_anterior(self) -> "PrestamoInput":
        if self.fecha_devolucion_prevista < self.fecha_prestamo:
            raise ValueError(
                "fecha_devolucion_prevista no puede ser anterior a fecha_prestamo."
            )
        return self


class PrestamoResponse(PrestamoInput):
    model_config = ConfigDict(from_attributes=True)

    id_prestamo: int


class DetallePrestamoInput(BaseModel):
    """
    Cuerpo de entrada para POST /prestamos/{id}/detalles.
    RN-02: el estado del elemento se verifica en el servicio.
    """
    id_elemento: int
    cantidad: Annotated[int, Field(ge=1)]


class DetallePrestamoResponse(DetallePrestamoInput):
    model_config = ConfigDict(from_attributes=True)

    id_detalle_prestamo: int
    id_prestamo: int
