from sqlalchemy import Integer, ForeignKey, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base


class Existencia(Base):
    __tablename__ = "existencias"
    __table_args__ = (
        # RN-06: cantidad_disponible nunca negativa
        CheckConstraint("cantidad_disponible >= 0", name="ck_existencias_cantidad_no_negativa"),
    )

    id_existencia: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_elemento: Mapped[int] = mapped_column(ForeignKey("elementos.id_elemento"), nullable=False)
    id_ubicacion: Mapped[int] = mapped_column(ForeignKey("ubicaciones.id_ubicacion"), nullable=False)
    cantidad_disponible: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    elemento: Mapped["Elemento"] = relationship(back_populates="existencias")
    ubicacion: Mapped["Ubicacion"] = relationship(back_populates="existencias")
