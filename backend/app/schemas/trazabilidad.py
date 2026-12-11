from pydantic import BaseModel, ConfigDict
from app.schemas.elementos import ElementoResponse
from app.schemas.movimientos import MovimientoResponse


class TrazabilidadResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    elemento: ElementoResponse
    movimientos: list[MovimientoResponse]
