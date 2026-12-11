"""
Servicio de Préstamos y Detalles.

RN-02: solo se pueden prestar elementos en estado 'Disponible'.
        Estados rechazados: 'Prestado', 'Dañado', 'Dado de baja'.
RN-03: id_autorizador obligatorio y debe existir.
RN-06: se descuenta del stock al agregar el detalle del préstamo.
"""
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.prestamos import Prestamo, DetallePrestamo
from app.models.elementos import Elemento
from app.models.usuarios import Usuario
from app.schemas.prestamos import PrestamoInput, DetallePrestamoInput
from app.core.exceptions import BadRequestError, NotFoundError
from app.services import auditoria_service
from app.services.existencias_service import ajustar_cantidad

_SYSTEM_USER_ID = 1

# Estados que bloquean el préstamo (RN-02)
ESTADOS_NO_PRESTABLE = {"Prestado", "Dañado", "Dado de baja"}


def listar(
    db: Session,
    id_receptor: int | None,
    estado: str | None,
) -> list[Prestamo]:
    stmt = select(Prestamo)
    if id_receptor:
        stmt = stmt.where(Prestamo.id_receptor == id_receptor)
    if estado:
        stmt = stmt.where(Prestamo.estado == estado)
    return list(db.execute(stmt).scalars().all())


def crear(
    db: Session,
    datos: PrestamoInput,
    id_usuario_sesion: int = _SYSTEM_USER_ID,
) -> Prestamo:
    for uid, label in [
        (datos.id_entregador, "entregador"),
        (datos.id_receptor, "receptor"),
        (datos.id_autorizador, "autorizador"),
    ]:
        if db.get(Usuario, uid) is None:
            raise NotFoundError(f"Usuario {uid} ({label}) no encontrado.")

    prestamo = Prestamo(**datos.model_dump())
    db.add(prestamo)
    db.flush()

    auditoria_service.registrar(
        db, id_usuario_sesion, "INSERT", "prestamos",
        f"Préstamo creado: id={prestamo.id_prestamo}, receptor={datos.id_receptor}",
    )
    return prestamo


def agregar_detalle(
    db: Session,
    id_prestamo: int,
    datos: DetallePrestamoInput,
    id_usuario_sesion: int = _SYSTEM_USER_ID,
) -> DetallePrestamo:
    prestamo = db.get(Prestamo, id_prestamo)
    if prestamo is None:
        raise NotFoundError(f"Préstamo {id_prestamo} no encontrado.")

    elemento = db.get(Elemento, datos.id_elemento)
    if elemento is None:
        raise NotFoundError(f"Elemento {datos.id_elemento} no encontrado.")

    # RN-02: rechazar elementos no disponibles
    if elemento.estado in ESTADOS_NO_PRESTABLE:
        raise BadRequestError(
            f"El elemento '{elemento.nombre}' está en estado '{elemento.estado}' "
            f"y no puede ser prestado (RN-02). "
            f"Estados no permitidos: {', '.join(sorted(ESTADOS_NO_PRESTABLE))}."
        )

    detalle = DetallePrestamo(
        id_prestamo=id_prestamo,
        id_elemento=datos.id_elemento,
        cantidad=datos.cantidad,
    )
    db.add(detalle)

    # Actualizar estado del elemento
    elemento.estado = "Prestado"

    # RN-06: descontar del stock
    _descontar_stock(db, datos.id_elemento, datos.cantidad, id_usuario_sesion)

    db.flush()

    auditoria_service.registrar(
        db, id_usuario_sesion, "INSERT", "detalle_prestamo",
        f"Detalle préstamo: prestamo={id_prestamo}, elemento={datos.id_elemento}, cantidad={datos.cantidad}",
    )
    return detalle


def _descontar_stock(
    db: Session,
    id_elemento: int,
    cantidad: int,
    id_usuario: int,
) -> None:
    from app.models.existencias import Existencia
    stmt = (
        select(Existencia)
        .where(Existencia.id_elemento == id_elemento)
        .where(Existencia.cantidad_disponible >= cantidad)
        .limit(1)
    )
    existencia = db.execute(stmt).scalar_one_or_none()
    if existencia is None:
        raise BadRequestError(
            f"Stock insuficiente para el elemento {id_elemento}. "
            f"Se requieren {cantidad} unidad(es) disponible(s) (RN-06)."
        )
    ajustar_cantidad(db, id_elemento, existencia.id_ubicacion, -cantidad, id_usuario)
