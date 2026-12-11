from sqlalchemy import Integer, String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id_usuario: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id_rol: Mapped[int] = mapped_column(ForeignKey("roles.id_rol"), nullable=False)
    nombres: Mapped[str] = mapped_column(String(100), nullable=False)
    apellidos: Mapped[str] = mapped_column(String(100), nullable=False)
    documento: Mapped[str] = mapped_column(String(30), nullable=False, unique=True)
    correo: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    contrasena: Mapped[str] = mapped_column(String(255), nullable=False)
    estado: Mapped[str] = mapped_column(String(30), nullable=False, default="Activo")

    rol: Mapped["Rol"] = relationship(back_populates="usuarios")

    solicitudes: Mapped[list["Solicitud"]] = relationship(
        "Solicitud", foreign_keys="Solicitud.id_usuario", back_populates="usuario"
    )
    solicitudes_autorizadas: Mapped[list["Solicitud"]] = relationship(
        "Solicitud", foreign_keys="Solicitud.id_autorizador", back_populates="autorizador"
    )
    prestamos_entregados: Mapped[list["Prestamo"]] = relationship(
        "Prestamo", foreign_keys="Prestamo.id_entregador", back_populates="entregador"
    )
    prestamos_recibidos: Mapped[list["Prestamo"]] = relationship(
        "Prestamo", foreign_keys="Prestamo.id_receptor", back_populates="receptor"
    )
    prestamos_autorizados: Mapped[list["Prestamo"]] = relationship(
        "Prestamo", foreign_keys="Prestamo.id_autorizador", back_populates="autorizador"
    )
    movimientos: Mapped[list["Movimiento"]] = relationship(back_populates="usuario")
    incidencias: Mapped[list["Incidencia"]] = relationship(back_populates="usuario")
    auditorias: Mapped[list["Auditoria"]] = relationship(back_populates="usuario")
