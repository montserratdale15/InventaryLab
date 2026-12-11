"""
Servicio de Existencias.

RN-06: cantidad_disponible nunca puede ser negativa.
         Se valida a nivel de schema (ge=0) y aquí en la lógica de ajuste.
"""
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.existencias import Existencia
from app.models.elementos import Elemento
from app.models.ubicaciones import Ubicacion
from app.schemas.existencias import ExistenciaInput
from app.core.exceptions import BadRequestError, NotFoundError
from app.services import auditoria_service

_SYSTEM_USER_ID = 1


def listar(
    db: Session,
    id_elemento: int | None,
    id_ubicacion: int | None,
) -> list[Existencia]:
    stmt = select(Existencia)
    if id_elemento:
        stmt = stmt.where(Existencia.id_elemento == id_elemento)
    if id_ubicacion:
        stmt = stmt.where(Existencia.id_ubicacion == id_ubicacion)
    return list(db.execute(stmt).scalars().all())


def crear(db: Session, datos: ExistenciaInput, id_usuario: int = _SYSTEM_USER_ID) -> Existencia:
    if db.get(Elemento, datos.id_elemento) is None:
        raise NotFoundError(f"Elemento {datos.id_elemento} no encontrado.")
    if db.get(Ubicacion, datos.id_ubicacion) is None:
        raise NotFoundError(f"Ubicación {datos.id_ubicacion} no encontrada.")
    if datos.cantidad_disponible < 0:
        raise BadRequestError("La cantidad disponible no puede ser negativa.")

    existencia = Existencia(**datos.model_dump())
    db.add(existencia)
    db.flush()

    auditoria_service.registrar(
        db, id_usuario, "INSERT", "existencias",
        f"Existencia registrada: elemento={datos.id_elemento}, "
        f"ubicacion={datos.id_ubicacion}, cantidad={datos.cantidad_disponible}",
    )
    return existencia


def ajustar_cantidad(
    db: Session,
    id_elemento: int,
    id_ubicacion: int,
    delta: int,
    id_usuario: int = _SYSTEM_USER_ID,
) -> Existencia:
    """
    Suma `delta` (positivo o negativo) a la existencia de un elemento
    en una ubicación. Lanza BadRequestError si el resultado es negativo (RN-06).
    """
    stmt = (
        select(Existencia)
        .where(Existencia.id_elemento == id_elemento)
        .where(Existencia.id_ubicacion == id_ubicacion)
    )
    existencia = db.execute(stmt).scalar_one_or_none()
    if existencia is None:
        raise NotFoundError(
            f"No existe registro de existencia para elemento={id_elemento} "
            f"en ubicacion={id_ubicacion}."
        )

    nueva_cantidad = existencia.cantidad_disponible + delta
    if nueva_cantidad < 0:
        raise BadRequestError(
            f"La operación dejaría la cantidad disponible en {nueva_cantidad}. "
            "No se permiten cantidades negativas (RN-06)."
        )

    existencia.cantidad_disponible = nueva_cantidad
    db.flush()

    auditoria_service.registrar(
        db, id_usuario, "UPDATE", "existencias",
        f"Ajuste de cantidad: elemento={id_elemento}, "
        f"ubicacion={id_ubicacion}, delta={delta}, nuevo={nueva_cantidad}",
    )
    return existencia
