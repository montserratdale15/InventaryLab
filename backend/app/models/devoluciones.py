from sqlalchemy import Integer, String, Text, ForeignKey, TIMESTAMP
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
import datetime


class Devolucion(Base):
    __tablename__ = "devoluciones"

    id_devolucion: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_detalle_prestamo: Mapped[int] = mapped_column(
        ForeignKey("detalle_prestamo.id_detalle_prestamo"), nullable=False
    )
    fecha_devolucion: Mapped[datetime.datetime] = mapped_column(TIMESTAMP, nullable=False)
    # RN-04: estado_fisico registrado en la devolución
    estado_fisico: Mapped[str] = mapped_column(String(30), nullable=False)
    observaciones: Mapped[str | None] = mapped_column(Text)

    detalle_prestamo: Mapped["DetallePrestamo"] = relationship(back_populates="devoluciones")
    movimientos: Mapped[list["Movimiento"]] = relationship(back_populates="devolucion")
