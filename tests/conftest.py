# tests/conftest.py
"""Fixtures compartilhadas pelos testes."""
from collections.abc import Iterator

import pytest
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, SQLModel, create_engine

import app.models  # noqa: F401  (registra as tabelas no metadata)


@pytest.fixture(name="session")
def session_fixture() -> Iterator[Session]:
    """Fornece uma sessão sobre um banco SQLite em memória, isolado por teste."""
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session