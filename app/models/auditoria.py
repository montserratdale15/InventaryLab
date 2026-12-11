from sqlalchemy import Integer, String, Text, ForeignKey, TIMESTAMP
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
import datetime


class Auditoria(Base):
    """
    RN-05: cada escritura en tablas sensibles genera un registro de auditoría
    con usuario, acción, tabla afectada, fecha/hora y descripción del cambio.
    """
    __tablename__ = "auditoria"

    id_auditoria: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_usuario: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"), nullable=False)
    accion: Mapped[str] = mapped_column(String(100), nullable=False)
    tabla_afectada: Mapped[str] = mapped_column(String(100), nullable=False)
    fecha_hora: Mapped[datetime.datetime] = mapped_column(TIMESTAMP, nullable=False)
    descripcion: Mapped[str | None] = mapped_column(Text)

    usuario: Mapped["Usuario"] = relationship(back_populates="auditorias")
