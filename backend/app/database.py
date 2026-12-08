from __future__ import annotations

import re
from typing import Generator

from sqlalchemy import create_engine, event, inspect
from sqlalchemy.schema import CreateSchema
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import get_settings


class Base(DeclarativeBase):
    """Declarative base for all SQLAlchemy ORM models."""


settings = get_settings()


def _build_engine(database_url: str):
    connect_args = (
        {"check_same_thread": False}
        if database_url.startswith("sqlite")
        else {}
    )
    if database_url.startswith(("postgresql://", "postgres://")):
        database_url = "postgresql+psycopg://" + database_url.split("://", 1)[1]
    schema = get_settings().database_schema
    if schema and database_url.startswith("postgresql"):
        if not re.fullmatch(r"[a-z_][a-z0-9_]{0,62}", schema):
            raise ValueError("Invalid database schema name")
    db_engine = create_engine(
        database_url,
        connect_args=connect_args,
        pool_pre_ping=True,
    )

    if schema and db_engine.dialect.name == "postgresql":
        @event.listens_for(db_engine, "connect")
        def set_schema(connection, _record):
            with connection.cursor() as cursor:
                cursor.execute('SET search_path TO "' + schema + '"')
            connection.commit()
    return db_engine


engine = _build_engine(settings.database_url)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


def reconfigure_engine(database_url: str) -> None:
    """Rebind module engine/SessionLocal (used by isolated test runs)."""
    global engine
    engine.dispose()
    engine = _build_engine(database_url)
    SessionLocal.configure(bind=engine)


def create_tables() -> None:
    """Create database tables if they do not exist."""
    with engine.begin() as connection:
        schema = get_settings().database_schema
        if schema and connection.dialect.name == "postgresql" and not inspect(connection).has_schema(schema):
            connection.execute(CreateSchema(schema, if_not_exists=True))
        Base.metadata.create_all(bind=connection)


def get_db() -> Generator[Session, None, None]:
    """Yield a scoped SQLAlchemy session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
