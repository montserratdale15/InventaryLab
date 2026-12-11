"""
Servicio de Devoluciones.

RN-04: al devolver un elemento se registran fecha, estado_fisico y observaciones.
        Se conserva el historial completo.
        El estado del elemento se actualiza según el estado_fisico:
          - 'Bueno' o 'Regular' → 'Disponible' + se restaura el stock.
          - 'Dañado'            → 'Dañado'      + NO se restaura el stock.
          - 'Dado de baja'      → 'Dado de baja' + NO se restaura el stock.
"""
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.devoluciones import Devolucion
from app.models.prestamos import DetallePrestamo
from app.models.elementos import Elemento
from app.schemas.devoluciones import DevolucionInput
from app.core.exceptions import BadRequestError, NotFoundError
from app.services import auditoria_service
from app.services.existencias_service import ajustar_cantidad

_SYSTEM_USER_ID = 1

_ESTADO_ELEMENTO: dict[str, str] = {
    "Bueno": "Disponible",
    "Regular": "Disponible",
    "Dañado": "Dañado",
    "Dado de baja": "Dado de baja",
}


def listar(db: Session, id_detalle_prestamo: int | None) -> list[Devolucion]:
    stmt = select(Devolucion)
    if id_detalle_prestamo:
        stmt = stmt.where(Devolucion.id_detalle_prestamo == id_detalle_prestamo)
    return list(db.execute(stmt).scalars().all())


def crear(
    db: Session,
    datos: DevolucionInput,
    id_usuario_sesion: int = _SYSTEM_USER_ID,
) -> Devolucion:
    detalle = db.get(DetallePrestamo, datos.id_detalle_prestamo)
    if detalle is None:
        raise NotFoundError(f"DetallePrestamo {datos.id_detalle_prestamo} no encontrado.")

    if datos.estado_fisico not in _ESTADO_ELEMENTO:
        raise BadRequestError(
            f"estado_fisico '{datos.estado_fisico}' no válido. "
            f"Valores aceptados: {list(_ESTADO_ELEMENTO.keys())}."
        )

    # RN-04: registrar la devolución (conservar historial)
    devolucion = Devolucion(**datos.model_dump())
    db.add(devolucion)
    db.flush()

    # Actualizar estado del elemento
    elemento = db.get(Elemento, detalle.id_elemento)
    nuevo_estado = _ESTADO_ELEMENTO[datos.estado_fisico]
    elemento.estado = nuevo_estado

    # Si queda disponible, restaurar existencia (RN-06)
    if nuevo_estado == "Disponible":
        from app.models.existencias import Existencia
        stmt = (
            select(Existencia)
            .where(Existencia.id_elemento == detalle.id_elemento)
            .limit(1)
        )
        existencia = db.execute(stmt).scalar_one_or_none()
        if existencia:
            ajustar_cantidad(
                db,
                detalle.id_elemento,
                existencia.id_ubicacion,
                +detalle.cantidad,
                id_usuario_sesion,
            )

    db.flush()

    auditoria_service.registrar(
        db, id_usuario_sesion, "INSERT", "devoluciones",
        f"Devolución id={devolucion.id_devolucion}, "
        f"detalle_prestamo={datos.id_detalle_prestamo}, "
        f"estado_fisico={datos.estado_fisico}, nuevo_estado_elemento={nuevo_estado}",
    )
    return devolucion
