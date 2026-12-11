"""
Servicio de Movimientos y Detalles.

RN-05: cada movimiento queda auditado con usuario, fecha/hora y acción.
        Los traslados actualizan la existencia en origen y destino.
"""
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.movimientos import Movimiento, DetalleMovimiento
from app.models.elementos import Elemento
from app.models.ubicaciones import Ubicacion
from app.schemas.movimientos import MovimientoInput, DetalleMovimientoInput
from app.core.exceptions import BadRequestError, NotFoundError
from app.services import auditoria_service
from app.services.existencias_service import ajustar_cantidad

_SYSTEM_USER_ID = 1


def listar(
    db: Session,
    id_elemento: int | None,
    id_usuario: int | None,
    tipo_movimiento: str | None,
) -> list[Movimiento]:
    stmt = select(Movimiento)
    if id_usuario:
        stmt = stmt.where(Movimiento.id_usuario == id_usuario)
    if tipo_movimiento:
        stmt = stmt.where(Movimiento.tipo_movimiento == tipo_movimiento)
    if id_elemento:
        stmt = stmt.join(DetalleMovimiento).where(
            DetalleMovimiento.id_elemento == id_elemento
        )
    return list(db.execute(stmt).scalars().all())


def crear(
    db: Session,
    datos: MovimientoInput,
    id_usuario_sesion: int = _SYSTEM_USER_ID,
) -> Movimiento:
    movimiento = Movimiento(**datos.model_dump())
    db.add(movimiento)
    db.flush()

    auditoria_service.registrar(
        db, id_usuario_sesion, "INSERT", "movimientos",
        f"Movimiento creado: id={movimiento.id_movimiento}, "
        f"tipo={datos.tipo_movimiento}, usuario={datos.id_usuario}",
    )
    return movimiento


def agregar_detalle(
    db: Session,
    id_movimiento: int,
    datos: DetalleMovimientoInput,
    id_usuario_sesion: int = _SYSTEM_USER_ID,
) -> DetalleMovimiento:
    if db.get(Movimiento, id_movimiento) is None:
        raise NotFoundError(f"Movimiento {id_movimiento} no encontrado.")
    if db.get(Elemento, datos.id_elemento) is None:
        raise NotFoundError(f"Elemento {datos.id_elemento} no encontrado.")

    if datos.id_ubicacion_origen and db.get(Ubicacion, datos.id_ubicacion_origen) is None:
        raise NotFoundError(f"Ubicación origen {datos.id_ubicacion_origen} no encontrada.")
    if datos.id_ubicacion_destino and db.get(Ubicacion, datos.id_ubicacion_destino) is None:
        raise NotFoundError(f"Ubicación destino {datos.id_ubicacion_destino} no encontrada.")

    # Traslado: ajustar existencias en origen y destino (RN-06)
    if datos.id_ubicacion_origen and datos.id_ubicacion_destino and datos.cantidad > 0:
        if datos.id_ubicacion_origen == datos.id_ubicacion_destino:
            raise BadRequestError(
                "La ubicación de origen y destino no pueden ser la misma en un traslado."
            )
        ajustar_cantidad(
            db, datos.id_elemento, datos.id_ubicacion_origen,
            -datos.cantidad, id_usuario_sesion,
        )
        _sumar_o_crear_existencia(
            db, datos.id_elemento, datos.id_ubicacion_destino,
            datos.cantidad, id_usuario_sesion,
        )

    detalle = DetalleMovimiento(id_movimiento=id_movimiento, **datos.model_dump())
    db.add(detalle)
    db.flush()

    auditoria_service.registrar(
        db, id_usuario_sesion, "INSERT", "detalle_movimiento",
        f"Detalle movimiento: movimiento={id_movimiento}, "
        f"elemento={datos.id_elemento}, cantidad={datos.cantidad}",
    )
    return detalle


def trazabilidad_elemento(db: Session, id_elemento: int) -> tuple[Elemento, list[Movimiento]]:
    elemento = db.get(Elemento, id_elemento)
    if elemento is None:
        raise NotFoundError(f"Elemento {id_elemento} no encontrado.")

    stmt = (
        select(Movimiento)
        .join(DetalleMovimiento)
        .where(DetalleMovimiento.id_elemento == id_elemento)
        .order_by(Movimiento.fecha_movimiento.desc())
    )
    movimientos = list(db.execute(stmt).scalars().all())
    return elemento, movimientos


def _sumar_o_crear_existencia(
    db: Session,
    id_elemento: int,
    id_ubicacion: int,
    cantidad: int,
    id_usuario: int,
) -> None:
    from app.models.existencias import Existencia
    stmt = (
        select(Existencia)
        .where(Existencia.id_elemento == id_elemento)
        .where(Existencia.id_ubicacion == id_ubicacion)
    )
    existencia = db.execute(stmt).scalar_one_or_none()
    if existencia:
        ajustar_cantidad(db, id_elemento, id_ubicacion, +cantidad, id_usuario)
    else:
        nueva = Existencia(
            id_elemento=id_elemento,
            id_ubicacion=id_ubicacion,
            cantidad_disponible=cantidad,
        )
        db.add(nueva)
        db.flush()
