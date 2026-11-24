# tests/test_database.py
"""Testes da configuração do banco de dados."""
from collections.abc import Iterator

import pytest
from sqlalchemy import inspect
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, create_engine

import app.models  # noqa: F401  (registra as tabelas no metadata)
from app.db import database


@pytest.fixture(name="memory_engine")
def memory_engine_fixture(monkeypatch: pytest.MonkeyPatch) -> Iterator[object]:
    """Substitui o engine do módulo por um SQLite em memória."""
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    monkeypatch.setattr(database, "engine", engine)
    yield engine


def test_create_db_and_tables_creates_both_tables(memory_engine) -> None:
    database.create_db_and_tables()

    table_names = inspect(memory_engine).get_table_names()
    assert "solar_plant" in table_names
    assert "generation_reading" in table_names


def test_create_db_and_tables_is_idempotent(memory_engine) -> None:
    database.create_db_and_tables()
    database.create_db_and_tables()  # não deve levantar erro


def test_get_session_yields_session_and_closes(memory_engine) -> None:
    generator = database.get_session()
    session = next(generator)

    assert isinstance(session, Session)

    with pytest.raises(StopIteration):
        next(generator)