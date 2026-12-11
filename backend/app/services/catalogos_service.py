from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models.categorias import Categoria
from app.models.ubicaciones import Ubicacion


def listar_categorias(db: Session) -> list[Categoria]:
    return list(db.execute(select(Categoria)).scalars().all())


def listar_ubicaciones(db: Session) -> list[Ubicacion]:
    return list(db.execute(select(Ubicacion)).scalars().all())
