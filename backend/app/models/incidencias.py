from sqlalchemy import Integer, String, Text, ForeignKey, TIMESTAMP
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
import datetime


class Incidencia(Base):
    __tablename__ = "incidencias"

    id_incidencia: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_elemento: Mapped[int] = mapped_column(ForeignKey("elementos.id_elemento"), nullable=False)
    id_usuario: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"), nullable=False)
    tipo_incidencia: Mapped[str] = mapped_column(String(30), nullable=False)
    descripcion: Mapped[str | None] = mapped_column(Text)
    fecha_registro: Mapped[datetime.datetime] = mapped_column(TIMESTAMP, nullable=False)
    estado: Mapped[str] = mapped_column(String(30), nullable=False, default="Registrada")

    elemento: Mapped["Elemento"] = relationship(back_populates="incidencias")
    usuario: Mapped["Usuario"] = relationship(back_populates="incidencias")
