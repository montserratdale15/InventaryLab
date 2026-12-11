# Importar todos los modelos para que Alembic los detecte
from app.models.roles import Rol
from app.models.usuarios import Usuario
from app.models.fichas_formacion import FichaFormacion
from app.models.categorias import Categoria
from app.models.ubicaciones import Ubicacion
from app.models.elementos import Elemento
from app.models.existencias import Existencia
from app.models.solicitudes import Solicitud, DetalleSolicitud
from app.models.prestamos import Prestamo, DetallePrestamo
from app.models.devoluciones import Devolucion
from app.models.movimientos import Movimiento, DetalleMovimiento
from app.models.incidencias import Incidencia
from app.models.auditoria import Auditoria

__all__ = [
    "Rol", "Usuario", "FichaFormacion",
    "Categoria", "Ubicacion", "Elemento", "Existencia",
    "Solicitud", "DetalleSolicitud",
    "Prestamo", "DetallePrestamo",
    "Devolucion",
    "Movimiento", "DetalleMovimiento",
    "Incidencia", "Auditoria",
]
