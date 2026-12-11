from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base


class Ubicacion(Base):
    __tablename__ = "ubicaciones"

    id_ubicacion: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    nombre: Mapped[str] = mapped_column(String(100), nullable=False)
    descripcion: Mapped[str | None] = mapped_column(Text)
    estado: Mapped[str] = mapped_column(String(30), nullable=False, default="Activo")

    existencias: Mapped[list["Existencia"]] = relationship(back_populates="ubicacion")
    detalles_movimiento_origen: Mapped[list["DetalleMovimiento"]] = relationship(
        "DetalleMovimiento",
        foreign_keys="DetalleMovimiento.id_ubicacion_origen",
        back_populates="ubicacion_origen",
    )
    detalles_movimiento_destino: Mapped[list["DetalleMovimiento"]] = relationship(
        "DetalleMovimiento",
        foreign_keys="DetalleMovimiento.id_ubicacion_destino",
        back_populates="ubicacion_destino",
    )
