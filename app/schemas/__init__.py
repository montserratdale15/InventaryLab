# Schemas Pydantic — re-exportados para facilitar imports
from app.schemas.elementos import ElementoInput, ElementoResponse
from app.schemas.existencias import ExistenciaInput, ExistenciaResponse
from app.schemas.solicitudes import (
    SolicitudInput, SolicitudResponse,
    DetalleSolicitudInput, DetalleSolicitudResponse,
)
from app.schemas.prestamos import (
    PrestamoInput, PrestamoResponse,
    DetallePrestamoInput, DetallePrestamoResponse,
)
from app.schemas.devoluciones import DevolucionInput, DevolucionResponse
from app.schemas.movimientos import (
    MovimientoInput, MovimientoResponse,
    DetalleMovimientoInput, DetalleMovimientoResponse,
)
from app.schemas.catalogos import CategoriaResponse, UbicacionResponse
from app.schemas.incidencias import IncidenciaInput, IncidenciaResponse
from app.schemas.trazabilidad import TrazabilidadResponse

__all__ = [
    "ElementoInput", "ElementoResponse",
    "ExistenciaInput", "ExistenciaResponse",
    "SolicitudInput", "SolicitudResponse",
    "DetalleSolicitudInput", "DetalleSolicitudResponse",
    "PrestamoInput", "PrestamoResponse",
    "DetallePrestamoInput", "DetallePrestamoResponse",
    "DevolucionInput", "DevolucionResponse",
    "MovimientoInput", "MovimientoResponse",
    "DetalleMovimientoInput", "DetalleMovimientoResponse",
    "CategoriaResponse", "UbicacionResponse",
    "IncidenciaInput", "IncidenciaResponse",
    "TrazabilidadResponse",
]
