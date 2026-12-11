"""
Tests de humo — verifican que la app arranca y los endpoints responden
sin necesitar base de datos real (se usa SQLite en memoria).
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.base import Base
from app.dependencies import get_db
from app.main import create_app

# ── Base de datos SQLite en memoria para pruebas ──────────────────────────────
TEST_DATABASE_URL = "sqlite:///:memory:"
engine_test = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine_test)
Base.metadata.create_all(bind=engine_test)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


@pytest.fixture
def client():
    app = create_app()
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


# ── Pruebas ───────────────────────────────────────────────────────────────────

def test_docs_disponibles(client):
    r = client.get("/docs")
    assert r.status_code == 200


def test_listar_elementos_vacio(client):
    r = client.get("/api/v1/elementos")
    assert r.status_code == 200
    assert r.json() == []


def test_listar_categorias_vacio(client):
    r = client.get("/api/v1/categorias")
    assert r.status_code == 200
    assert r.json() == []


def test_listar_ubicaciones_vacio(client):
    r = client.get("/api/v1/ubicaciones")
    assert r.status_code == 200
    assert r.json() == []


def test_elemento_no_encontrado(client):
    r = client.get("/api/v1/elementos/9999")
    assert r.status_code == 404


def test_crear_elemento_sin_categoria_lanza_404(client):
    payload = {
        "id_categoria": 999,
        "codigo": "TEST-001",
        "nombre": "Prueba",
        "tipo_elemento": "Equipo",
        "estado": "Disponible",
    }
    r = client.post("/api/v1/elementos", json=payload)
    assert r.status_code == 404


def test_prestamo_fecha_invalida(client):
    """fecha_devolucion_prevista anterior a fecha_prestamo → 422."""
    payload = {
        "id_entregador": 1,
        "id_receptor": 2,
        "id_autorizador": 3,
        "fecha_prestamo": "2026-12-15T10:00:00",
        "fecha_devolucion_prevista": "2026-12-10T10:00:00",
        "estado": "Pendiente",
    }
    r = client.post("/api/v1/prestamos", json=payload)
    assert r.status_code == 422


def test_existencia_cantidad_negativa(client):
    """cantidad_disponible negativa → 422 (validación Pydantic)."""
    payload = {"id_elemento": 1, "id_ubicacion": 1, "cantidad_disponible": -5}
    r = client.post("/api/v1/existencias", json=payload)
    assert r.status_code == 422
