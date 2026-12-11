from sqlalchemy import Integer, String, Text, ForeignKey, TIMESTAMP
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
import datetime


class Movimiento(Base):
    __tablename__ = "movimientos"

    id_movimiento: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    # RN-05: movimiento siempre auditado con usuario y fecha
    id_usuario: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"), nullable=False)
    id_solicitud: Mapped[int | None] = mapped_column(ForeignKey("solicitudes.id_solicitud"))
    id_prestamo: Mapped[int | None] = mapped_column(ForeignKey("prestamos.id_prestamo"))
    id_devolucion: Mapped[int | None] = mapped_column(ForeignKey("devoluciones.id_devolucion"))
    tipo_movimiento: Mapped[str] = mapped_column(String(30), nullable=False)
    fecha_movimiento: Mapped[datetime.datetime] = mapped_column(TIMESTAMP, nullable=False)
    observaciones: Mapped[str | None] = mapped_column(Text)

    usuario: Mapped["Usuario"] = relationship(back_populates="movimientos")
    solicitud: Mapped["Solicitud | None"] = relationship(back_populates="movimientos")
    prestamo: Mapped["Prestamo | None"] = relationship(back_populates="movimientos")
    devolucion: Mapped["Devolucion | None"] = relationship(back_populates="movimientos")
    detalles: Mapped[list["DetalleMovimiento"]] = relationship(back_populates="movimiento")


class DetalleMovimiento(Base):
    __tablename__ = "detalle_movimiento"

    id_detalle_movimiento: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_movimiento: Mapped[int] = mapped_column(ForeignKey("movimientos.id_movimiento"), nullable=False)
    id_elemento: Mapped[int] = mapped_column(ForeignKey("elementos.id_elemento"), nullable=False)
    # Traslados: origen y destino opcionales (pueden ser None para ingresos/bajas)
    id_ubicacion_origen: Mapped[int | None] = mapped_column(ForeignKey("ubicaciones.id_ubicacion"))
    id_ubicacion_destino: Mapped[int | None] = mapped_column(ForeignKey("ubicaciones.id_ubicacion"))
    cantidad: Mapped[int] = mapped_column(Integer, nullable=False, default=1)

    movimiento: Mapped["Movimiento"] = relationship(back_populates="detalles")
    elemento: Mapped["Elemento"] = relationship(back_populates="detalles_movimiento")
    ubicacion_origen: Mapped["Ubicacion | None"] = relationship(
        "Ubicacion",
        foreign_keys=[id_ubicacion_origen],
        back_populates="detalles_movimiento_origen",
    )
    ubicacion_destino: Mapped["Ubicacion | None"] = relationship(
        "Ubicacion",
        foreign_keys=[id_ubicacion_destino],
        back_populates="detalles_movimiento_destino",
    )
