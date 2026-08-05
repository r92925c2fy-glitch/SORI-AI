"""Application configuration loaded from environment variables.

Uses pydantic-settings for type-safe, validated configuration.
All settings can be overridden via environment variables or a .env file.
"""

from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central application settings."""

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application
    app_name: str = Field(default="SORI AI ERP", alias="APP_NAME")
    app_version: str = Field(default="0.1.0", alias="APP_VERSION")
    app_env: Literal["development", "staging", "production"] = Field(
        default="development",
        alias="APP_ENV",
    )
    app_debug: bool = Field(default=False, alias="APP_DEBUG")

    # Server
    backend_host: str = Field(default="0.0.0.0", alias="BACKEND_HOST")
    backend_port: int = Field(default=8000, alias="BACKEND_PORT")
    backend_reload: bool = Field(default=True, alias="BACKEND_RELOAD")
    log_level: str = Field(default="info", alias="BACKEND_LOG_LEVEL")

    # Database
    database_url: str = Field(
        default="postgresql+psycopg://sori:change_me@localhost:5432/sori_erp",
        alias="DATABASE_URL",
    )

    # CORS — comma-separated string in .env; validator normalizes to list
    cors_origins: str | list[str] = Field(
        default="http://localhost:3000",
        alias="CORS_ORIGINS",
    )

    # OpenAPI
    openapi_url: str = Field(default="/openapi.json", alias="OPENAPI_URL")
    docs_url: str = Field(default="/docs", alias="DOCS_URL")
    redoc_url: str = Field(default="/redoc", alias="REDOC_URL")

    # Supabase / Auth
    supabase_url: str = Field(default="", alias="SUPABASE_URL")
    supabase_jwt_secret: str = Field(default="", alias="SUPABASE_JWT_SECRET")
    default_tenant_id: str = Field(default="", alias="DEFAULT_TENANT_ID")
    dev_user_id: str = Field(
        default="00000000-0000-0000-0000-000000000001",
        alias="DEV_USER_ID",
    )

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str] | None) -> list[str]:
        """Accept comma-separated string or list for CORS origins."""
        if value is None or value == "":
            return ["http://localhost:3000"]
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @property
    def cors_origins_list(self) -> list[str]:
        origins = self.cors_origins
        if isinstance(origins, list):
            return origins
        return [o.strip() for o in origins.split(",") if o.strip()]

@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance (singleton)."""
    return Settings()


settings = get_settings()
