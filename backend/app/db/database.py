# app/db/database.py
"""Configuração da conexão com o banco de dados SQLite.

Define o engine do SQLModel, ativa a verificação de chaves estrangeiras,
cria as tabelas e fornece a sessão utilizada pelos endpoints do FastAPI.
"""

import os
from collections.abc import Iterator
from pathlib import Path
from typing import Any

from sqlite3 import Connection as SQLite3Connection
from sqlalchemy import event
from sqlalchemy.engine import Engine
from sqlmodel import Session, SQLModel, create_engine

# app/db/database.py -> parents[2] é a raiz do backend. Assim o arquivo do
# banco fica sempre no mesmo lugar, independente de onde o uvicorn é executado.
BASE_DIR: Path = Path(__file__).resolve().parents[2]
SQLITE_FILE_PATH: Path = Path(os.getenv("SQLITE_FILE_PATH", BASE_DIR / "solar.db"))
SQLITE_URL: str = f"sqlite:///{SQLITE_FILE_PATH}"

# Log das consultas SQL desativado por padrão; ative com SQL_ECHO=1.
SQL_ECHO: bool = os.getenv("SQL_ECHO") == "1"


@event.listens_for(Engine, "connect")
def _enable_sqlite_foreign_keys(dbapi_connection: Any, _connection_record: Any) -> None:
    """Ativa a verificação de chaves estrangeiras em toda conexão SQLite.

    O SQLite ignora `FOREIGN KEY` e `ON DELETE CASCADE` por padrão. Como o
    listener é registrado na classe `Engine`, ele vale para qualquer engine
    criado no processo, inclusive os bancos em memória dos testes.

    Args:
        dbapi_connection: Conexão DBAPI recém-aberta.
        _connection_record: Registro interno do pool (não utilizado).
    """
    if isinstance(dbapi_connection, SQLite3Connection):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()


engine: Engine = create_engine(
    SQLITE_URL,
    # O SQLite bloqueia o uso da conexão por outras threads por padrão, mas o
    # FastAPI atende requisições em threads distintas.
    connect_args={"check_same_thread": False},
    echo=SQL_ECHO,
)


def create_db_and_tables() -> None:
    """Cria no banco as tabelas de todos os modelos SQLModel registrados.

    Deve ser chamada na inicialização da aplicação (por exemplo, no
    `lifespan`), depois que os modelos forem importados. Tabelas já
    existentes não são alteradas.
    """
    SQLModel.metadata.create_all(engine)


def get_session() -> Iterator[Session]:
    """Fornece uma sessão do banco de dados por requisição.

    Pensada para uso como dependência do FastAPI (`app.deps.SessionDep`).
    A sessão é fechada automaticamente ao fim da requisição.

    Yields:
        Session: sessão ativa do SQLModel vinculada ao engine da aplicação.
    """
    with Session(engine) as session:
        yield session
