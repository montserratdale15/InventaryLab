"""
Servicio de Elementos.

RN-01: el código de un elemento debe ser único en todo el sistema.
         Si se intenta crear o actualizar con un código ya existente
         (en otro registro) se lanza BadRequestError.
"""
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.elementos import Elemento
from app.models.categorias import Categoria
from app.schemas.elementos import ElementoInput
from app.core.exceptions import BadRequestError, NotFoundError
from app.services import auditoria_service

_SYSTEM_USER_ID = 1


def listar(
    db: Session,
    nombre: str | None,
    id_categoria: int | None,
    estado: str | None,
) -> list[Elemento]:
    stmt = select(Elemento)
    if nombre:
        stmt = stmt.where(Elemento.nombre.ilike(f"%{nombre}%"))
    if id_categoria:
        stmt = stmt.where(Elemento.id_categoria == id_categoria)
    if estado:
        stmt = stmt.where(Elemento.estado == estado)
    return list(db.execute(stmt).scalars().all())


def obtener(db: Session, id_elemento: int) -> Elemento:
    obj = db.get(Elemento, id_elemento)
    if obj is None:
        raise NotFoundError(f"Elemento {id_elemento} no encontrado.")
    return obj


def crear(db: Session, datos: ElementoInput, id_usuario: int = _SYSTEM_USER_ID) -> Elemento:
    _verificar_categoria(db, datos.id_categoria)
    _verificar_codigo_unico(db, datos.codigo, excluir_id=None)

    elem = Elemento(**datos.model_dump())
    db.add(elem)
    db.flush()

    auditoria_service.registrar(
        db, id_usuario, "INSERT", "elementos",
        f"Elemento creado: codigo={datos.codigo}, nombre={datos.nombre}",
    )
    return elem


def actualizar(
    db: Session,
    id_elemento: int,
    datos: ElementoInput,
    id_usuario: int = _SYSTEM_USER_ID,
) -> Elemento:
    elem = obtener(db, id_elemento)
    _verificar_categoria(db, datos.id_categoria)
    _verificar_codigo_unico(db, datos.codigo, excluir_id=id_elemento)

    for campo, valor in datos.model_dump().items():
        setattr(elem, campo, valor)
    db.flush()

    auditoria_service.registrar(
        db, id_usuario, "UPDATE", "elementos",
        f"Elemento actualizado: id={id_elemento}",
    )
    return elem


def _verificar_categoria(db: Session, id_categoria: int) -> None:
    if db.get(Categoria, id_categoria) is None:
        raise NotFoundError(f"Categoría {id_categoria} no encontrada.")


def _verificar_codigo_unico(db: Session, codigo: str, excluir_id: int | None) -> None:
    stmt = select(Elemento).where(Elemento.codigo == codigo)
    if excluir_id is not None:
        stmt = stmt.where(Elemento.id_elemento != excluir_id)
    existente = db.execute(stmt).scalar_one_or_none()
    if existente:
        raise BadRequestError(f"El código '{codigo}' ya está registrado en otro elemento.")
