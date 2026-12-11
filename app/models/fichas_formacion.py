from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base


class FichaFormacion(Base):
    __tablename__ = "fichas_formacion"

    id_ficha: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    numero_ficha: Mapped[str] = mapped_column(String(30), nullable=False, unique=True)
    programa: Mapped[str] = mapped_column(String(100), nullable=False)
    estado: Mapped[str] = mapped_column(String(30), nullable=False, default="Activo")

    solicitudes: Mapped[list["Solicitud"]] = relationship(back_populates="ficha")
