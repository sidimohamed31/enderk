from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

from .config import get_settings

settings = get_settings()

_connect_args = {}
if settings.sqlalchemy_url.startswith("sqlite"):
    _connect_args["check_same_thread"] = False

engine = create_engine(
    settings.sqlalchemy_url,
    pool_pre_ping=True,
    pool_recycle=300,
    connect_args=_connect_args,
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()


def init_db() -> None:
    from . import models  # noqa: F401

    Base.metadata.create_all(bind=engine)

    # Add columns introduced after initial deployment without requiring Alembic
    _run_migrations()


def _existing_columns(table_name: str) -> set[str]:
    inspector = inspect(engine)
    if table_name not in inspector.get_table_names():
        return set()
    return {col["name"] for col in inspector.get_columns(table_name)}


def _add_missing_columns(table_name: str, columns: tuple[str, ...], sql_type: str) -> None:
    existing = _existing_columns(table_name)
    if not existing:
        return

    missing = [col for col in columns if col not in existing]
    if not missing:
        return

    with engine.begin() as conn:
        for col in missing:
            conn.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {col} {sql_type}"))


def _run_migrations() -> None:
    _add_missing_columns("projects", ("mouqataa",), "VARCHAR(128)")
    _add_missing_columns(
        "projects",
        (
            "title_fr",
            "title_en",
            "description_fr",
            "description_en",
            "impact_fr",
            "impact_en",
            "category_fr",
            "category_en",
        ),
        "TEXT",
    )
    _add_missing_columns(
        "news_articles",
        (
            "title_fr",
            "title_en",
            "excerpt_fr",
            "excerpt_en",
            "body_fr",
            "body_en",
            "category_fr",
            "category_en",
        ),
        "TEXT",
    )


def ping_db() -> bool:
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except Exception:
        return False


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
