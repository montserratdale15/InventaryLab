from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    # Base de datos — prefijo postgresql+psycopg para psycopg3
    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/inventarylab"

    # Seguridad
    SECRET_KEY: str = "dev_secret_key_cambiar_en_produccion"

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    # API
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_TITLE: str = "InventaryLab API"
    PROJECT_VERSION: str = "1.0.0"
    PROJECT_DESCRIPTION: str = (
        "Sistema Inteligente de Gestión de Inventarios, Préstamos y "
        "Trazabilidad de Recursos de Formación — SENA."
    )

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
