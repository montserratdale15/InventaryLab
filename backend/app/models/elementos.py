from sqlalchemy import Integer, String, Text, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base


class Elemento(Base):
    __tablename__ = "elementos"
    __table_args__ = (UniqueConstraint("codigo", name="uq_elementos_codigo"),)

    id_elemento: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_categoria: Mapped[int] = mapped_column(ForeignKey("categorias.id_categoria"), nullable=False)
    # RN-01: código único
    codigo: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)
    nombre: Mapped[str] = mapped_column(String(150), nullable=False)
    descripcion: Mapped[str | None] = mapped_column(Text)
    tipo_elemento: Mapped[str] = mapped_column(String(30), nullable=False)
    # Estados válidos: Disponible | Prestado | Dañado | Dado de baja
    estado: Mapped[str] = mapped_column(String(30), nullable=False, default="Disponible")

    categoria: Mapped["Categoria"] = relationship(back_populates="elementos")
    existencias: Mapped[list["Existencia"]] = relationship(back_populates="elemento")
    detalles_solicitud: Mapped[list["DetalleSolicitud"]] = relationship(back_populates="elemento")
    detalles_prestamo: Mapped[list["DetallePrestamo"]] = relationship(back_populates="elemento")
    detalles_movimiento: Mapped[list["DetalleMovimiento"]] = relationship(back_populates="elemento")
    incidencias: Mapped[list["Incidencia"]] = relationship(back_populates="elemento")
