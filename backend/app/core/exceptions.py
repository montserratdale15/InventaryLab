from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse


# ── Excepciones de dominio ──────────────────────────────────────────────────

class BadRequestError(Exception):
    """Validación de negocio fallida (RN-01 … RN-06)."""
    def __init__(self, mensaje: str):
        self.mensaje = mensaje


class NotFoundError(Exception):
    """Recurso o referencia no encontrada."""
    def __init__(self, mensaje: str = "No se encontró el recurso solicitado."):
        self.mensaje = mensaje


class UnauthorizedError(Exception):
    """Sin autenticación o permisos insuficientes."""
    def __init__(self, mensaje: str = "Se requiere autenticación o permisos para esta operación."):
        self.mensaje = mensaje


# ── Registro de manejadores ─────────────────────────────────────────────────

def register_exception_handlers(app: FastAPI) -> None:

    @app.exception_handler(BadRequestError)
    async def bad_request_handler(request: Request, exc: BadRequestError):
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"error": "Bad Request", "mensaje": exc.mensaje},
        )

    @app.exception_handler(NotFoundError)
    async def not_found_handler(request: Request, exc: NotFoundError):
        return JSONResponse(
            status_code=status.HTTP_404_NOT_FOUND,
            content={"error": "Not Found", "mensaje": exc.mensaje},
        )

    @app.exception_handler(UnauthorizedError)
    async def unauthorized_handler(request: Request, exc: UnauthorizedError):
        return JSONResponse(
            status_code=status.HTTP_401_UNAUTHORIZED,
            content={"error": "Unauthorized", "mensaje": exc.mensaje},
        )
