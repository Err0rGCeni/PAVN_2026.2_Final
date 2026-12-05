# tests/test_database.py
"""Testes da configuração do banco de dados."""

import pytest
from sqlalchemy import inspect
from sqlalchemy.engine import Engine
from sqlmodel import Session

from app.db import database


@pytest.fixture(name="memory_engine")
def memory_engine_fixture(engine: Engine, monkeypatch: pytest.MonkeyPatch) -> Engine:
    """Substitui o engine do módulo pelo SQLite em memória da fixture `engine`."""
    monkeypatch.setattr(database, "engine", engine)
    return engine


def test_create_db_and_tables_creates_both_tables(memory_engine: Engine) -> None:
    database.create_db_and_tables()

    table_names = inspect(memory_engine).get_table_names()
    assert "solar_plant" in table_names
    assert "generation_reading" in table_names


def test_create_db_and_tables_is_idempotent(memory_engine: Engine) -> None:
    """Rodar a criação duas vezes não deve levantar erro."""
    database.create_db_and_tables()
    database.create_db_and_tables()


def test_foreign_keys_are_enabled(memory_engine: Engine) -> None:
    with memory_engine.connect() as connection:
        assert connection.exec_driver_sql("PRAGMA foreign_keys").scalar() == 1


def test_sqlite_file_path_is_absolute() -> None:
    """O banco não deve depender do diretório onde o uvicorn é executado."""
    assert database.SQLITE_FILE_PATH.is_absolute()


def test_get_session_yields_one_session_bound_to_engine(memory_engine: Engine) -> None:
    """O gerador entrega uma única sessão e termina em seguida.

    O fechamento da sessão é garantido pelo bloco `with` de `get_session`.
    """
    generator = database.get_session()
    session = next(generator)

    assert isinstance(session, Session)
    assert session.get_bind() is memory_engine
    with pytest.raises(StopIteration):
        next(generator)
