from pydantic import BaseModel, ConfigDict


class CategoriaResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_categoria: int
    nombre: str
    descripcion: str | None = None


class UbicacionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_ubicacion: int
    nombre: str
    descripcion: str | None = None
    estado: str
