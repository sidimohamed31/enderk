from functools import lru_cache
from pathlib import Path
from typing import List
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND_DIR = Path(__file__).resolve().parent.parent

_DEFAULT_CORS = ",".join(
    [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://enderek.org",
        "https://www.enderek.org",
    ]
)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(_BACKEND_DIR / ".env", ".env"),
        extra="ignore",
    )

    database_url: str = Field(default="sqlite:///./enderek.db", alias="DATABASE_URL")
    cloudinary_cloud_name: str = Field(default="", alias="CLOUDINARY_CLOUD_NAME")
    cloudinary_api_key: str = Field(default="", alias="CLOUDINARY_API_KEY")
    cloudinary_api_secret: str = Field(default="", alias="CLOUDINARY_API_SECRET")
    cloudinary_folder: str = Field(default="enderek-projects", alias="CLOUDINARY_FOLDER")
    cors_origins: str = Field(default=_DEFAULT_CORS, alias="CORS_ORIGINS")
    translation_email: str = Field(default="", alias="TRANSLATION_EMAIL")
    api_prefix: str = "/api"

    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip().rstrip("/") for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def cloudinary_configured(self) -> bool:
        return bool(
            self.cloudinary_cloud_name.strip()
            and self.cloudinary_api_key.strip()
            and self.cloudinary_api_secret.strip()
        )

    @property
    def sqlalchemy_url(self) -> str:
        url = self.database_url.strip()
        if url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+psycopg://", 1)
        elif url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+psycopg://", 1)
        return _ensure_postgres_ssl(url)


def _ensure_postgres_ssl(url: str) -> str:
    """Neon and most hosted Postgres providers require TLS."""
    if not url.startswith("postgresql"):
        return url

    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    needs_ssl = host.endswith(".neon.tech") or host.endswith(".supabase.co") or "render.com" in host
    if not needs_ssl:
        return url

    query = dict(parse_qsl(parsed.query, keep_blank_values=True))
    if "sslmode" not in query:
        query["sslmode"] = "require"
        parsed = parsed._replace(query=urlencode(query))
        return urlunparse(parsed)
    return url


@lru_cache
def get_settings() -> Settings:
    return Settings()
