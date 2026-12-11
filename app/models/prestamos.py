from sqlalchemy import Integer, String, ForeignKey, TIMESTAMP
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
import datetime


class Prestamo(Base):
    __tablename__ = "prestamos"

    id_prestamo: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_entregador: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"), nullable=False)
    id_receptor: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"), nullable=False)
    # RN-03: autorizador obligatorio
    id_autorizador: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"), nullable=False)
    fecha_prestamo: Mapped[datetime.datetime] = mapped_column(TIMESTAMP, nullable=False)
    fecha_devolucion_prevista: Mapped[datetime.datetime] = mapped_column(TIMESTAMP, nullable=False)
    estado: Mapped[str] = mapped_column(String(30), nullable=False, default="Pendiente")

    entregador: Mapped["Usuario"] = relationship(
        "Usuario", foreign_keys=[id_entregador], back_populates="prestamos_entregados"
    )
    receptor: Mapped["Usuario"] = relationship(
        "Usuario", foreign_keys=[id_receptor], back_populates="prestamos_recibidos"
    )
    autorizador: Mapped["Usuario"] = relationship(
        "Usuario", foreign_keys=[id_autorizador], back_populates="prestamos_autorizados"
    )
    detalles: Mapped[list["DetallePrestamo"]] = relationship(back_populates="prestamo")
    movimientos: Mapped[list["Movimiento"]] = relationship(back_populates="prestamo")


class DetallePrestamo(Base):
    __tablename__ = "detalle_prestamo"

    id_detalle_prestamo: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_prestamo: Mapped[int] = mapped_column(ForeignKey("prestamos.id_prestamo"), nullable=False)
    id_elemento: Mapped[int] = mapped_column(ForeignKey("elementos.id_elemento"), nullable=False)
    cantidad: Mapped[int] = mapped_column(Integer, nullable=False, default=1)

    prestamo: Mapped["Prestamo"] = relationship(back_populates="detalles")
    elemento: Mapped["Elemento"] = relationship(back_populates="detalles_prestamo")
    devoluciones: Mapped[list["Devolucion"]] = relationship(back_populates="detalle_prestamo")
