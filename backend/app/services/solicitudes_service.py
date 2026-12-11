"""
Servicio de Solicitudes y Detalles.

RN-03: la autorización de la salida debe quedar asociada a un responsable
        (id_autorizador obligatorio y debe existir como usuario).
RN-06: cantidad_entregada no puede superar la existencia disponible;
        no se pueden generar saldos negativos.
"""
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.solicitudes import Solicitud, DetalleSolicitud
from app.models.usuarios import Usuario
from app.models.fichas_formacion import FichaFormacion
from app.models.existencias import Existencia
from app.schemas.solicitudes import SolicitudInput, DetalleSolicitudInput
from app.core.exceptions import BadRequestError, NotFoundError
from app.services import auditoria_service

_SYSTEM_USER_ID = 1


def listar(
    db: Session,
    id_usuario: int | None,
    id_ficha: int | None,
    estado: str | None,
) -> list[Solicitud]:
    stmt = select(Solicitud)
    if id_usuario:
        stmt = stmt.where(Solicitud.id_usuario == id_usuario)
    if id_ficha:
        stmt = stmt.where(Solicitud.id_ficha == id_ficha)
    if estado:
        stmt = stmt.where(Solicitud.estado == estado)
    return list(db.execute(stmt).scalars().all())


def crear(db: Session, datos: SolicitudInput, id_usuario_sesion: int = _SYSTEM_USER_ID) -> Solicitud:
    if db.get(Usuario, datos.id_usuario) is None:
        raise NotFoundError(f"Usuario {datos.id_usuario} no encontrado.")
    if db.get(FichaFormacion, datos.id_ficha) is None:
        raise NotFoundError(f"Ficha de formación {datos.id_ficha} no encontrada.")
    # RN-03: autorizador debe existir
    if db.get(Usuario, datos.id_autorizador) is None:
        raise NotFoundError(
            f"Autorizador {datos.id_autorizador} no encontrado. "
            "La solicitud debe asociarse a un responsable (RN-03)."
        )

    sol = Solicitud(**datos.model_dump())
    db.add(sol)
    db.flush()

    auditoria_service.registrar(
        db, id_usuario_sesion, "INSERT", "solicitudes",
        f"Solicitud creada: id={sol.id_solicitud}, usuario={datos.id_usuario}",
    )
    return sol


def agregar_detalle(
    db: Session,
    id_solicitud: int,
    datos: DetalleSolicitudInput,
    id_usuario_sesion: int = _SYSTEM_USER_ID,
) -> DetalleSolicitud:
    if db.get(Solicitud, id_solicitud) is None:
        raise NotFoundError(f"Solicitud {id_solicitud} no encontrada.")

    # RN-06: si se entrega algo, verificar stock suficiente
    if datos.cantidad_entregada > 0:
        _verificar_stock(db, datos.id_elemento, datos.cantidad_entregada)

    detalle = DetalleSolicitud(
        id_solicitud=id_solicitud,
        **datos.model_dump(),
    )
    db.add(detalle)
    db.flush()

    auditoria_service.registrar(
        db, id_usuario_sesion, "INSERT", "detalle_solicitud",
        f"Detalle agregado: solicitud={id_solicitud}, "
        f"elemento={datos.id_elemento}, cantidad={datos.cantidad_solicitada}",
    )
    return detalle


def _verificar_stock(db: Session, id_elemento: int, cantidad: int) -> None:
    stmt = select(Existencia).where(Existencia.id_elemento == id_elemento)
    existencias = db.execute(stmt).scalars().all()
    total_disponible = sum(e.cantidad_disponible for e in existencias)
    if total_disponible < cantidad:
        raise BadRequestError(
            f"Stock insuficiente para el elemento {id_elemento}. "
            f"Disponible: {total_disponible}, solicitado: {cantidad} (RN-06)."
        )
