from sqlalchemy import Integer, String, Text, ForeignKey, TIMESTAMP
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
import datetime


class Solicitud(Base):
    __tablename__ = "solicitudes"

    id_solicitud: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_usuario: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"), nullable=False)
    id_ficha: Mapped[int] = mapped_column(ForeignKey("fichas_formacion.id_ficha"), nullable=False)
    # RN-03: autorización obligatoria ligada a un responsable
    id_autorizador: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"), nullable=False)
    fecha_solicitud: Mapped[datetime.datetime] = mapped_column(TIMESTAMP, nullable=False)
    finalidad: Mapped[str] = mapped_column(Text, nullable=False)
    estado: Mapped[str] = mapped_column(String(30), nullable=False, default="Pendiente")

    usuario: Mapped["Usuario"] = relationship(
        "Usuario", foreign_keys=[id_usuario], back_populates="solicitudes"
    )
    autorizador: Mapped["Usuario"] = relationship(
        "Usuario", foreign_keys=[id_autorizador], back_populates="solicitudes_autorizadas"
    )
    ficha: Mapped["FichaFormacion"] = relationship(back_populates="solicitudes")
    detalles: Mapped[list["DetalleSolicitud"]] = relationship(back_populates="solicitud")
    movimientos: Mapped[list["Movimiento"]] = relationship(back_populates="solicitud")


class DetalleSolicitud(Base):
    __tablename__ = "detalle_solicitud"

    id_detalle_solicitud: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_solicitud: Mapped[int] = mapped_column(ForeignKey("solicitudes.id_solicitud"), nullable=False)
    id_elemento: Mapped[int] = mapped_column(ForeignKey("elementos.id_elemento"), nullable=False)
    cantidad_solicitada: Mapped[int] = mapped_column(Integer, nullable=False)
    cantidad_entregada: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    solicitud: Mapped["Solicitud"] = relationship(back_populates="detalles")
    elemento: Mapped["Elemento"] = relationship(back_populates="detalles_solicitud")
