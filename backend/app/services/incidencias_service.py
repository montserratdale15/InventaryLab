from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.incidencias import Incidencia
from app.models.elementos import Elemento
from app.models.usuarios import Usuario
from app.schemas.incidencias import IncidenciaInput
from app.core.exceptions import NotFoundError
from app.services import auditoria_service

_SYSTEM_USER_ID = 1


def listar(db: Session, id_elemento: int | None) -> list[Incidencia]:
    stmt = select(Incidencia)
    if id_elemento:
        stmt = stmt.where(Incidencia.id_elemento == id_elemento)
    return list(db.execute(stmt).scalars().all())


def crear(
    db: Session,
    datos: IncidenciaInput,
    id_usuario_sesion: int = _SYSTEM_USER_ID,
) -> Incidencia:
    if db.get(Elemento, datos.id_elemento) is None:
        raise NotFoundError(f"Elemento {datos.id_elemento} no encontrado.")
    if db.get(Usuario, datos.id_usuario) is None:
        raise NotFoundError(f"Usuario {datos.id_usuario} no encontrado.")

    incidencia = Incidencia(**datos.model_dump())
    db.add(incidencia)
    db.flush()

    auditoria_service.registrar(
        db, id_usuario_sesion, "INSERT", "incidencias",
        f"Incidencia creada: id={incidencia.id_incidencia}, "
        f"elemento={datos.id_elemento}, tipo={datos.tipo_incidencia}",
    )
    return incidencia
