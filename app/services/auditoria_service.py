"""
RN-05 — Auditoría: cada operación de escritura sobre tablas sensibles
genera un registro en `auditoria` con usuario, acción, tabla y timestamp.
"""
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.auditoria import Auditoria


def registrar(
    db: Session,
    id_usuario: int,
    accion: str,
    tabla_afectada: str,
    descripcion: str | None = None,
) -> Auditoria:
    entrada = Auditoria(
        id_usuario=id_usuario,
        accion=accion,
        tabla_afectada=tabla_afectada,
        fecha_hora=datetime.utcnow(),
        descripcion=descripcion,
    )
    db.add(entrada)
    db.flush()  # obtiene id sin cerrar transacción
    return entrada
