# app/db/database.py
"""Configuração da conexão com o banco de dados SQLite.

Define o engine do SQLModel, a criação das tabelas e a dependência
de sessão utilizada pelos endpoints do FastAPI.
"""
from collections.abc import Iterator

from sqlmodel import Session, SQLModel, create_engine

SQLITE_FILE_NAME: str = "solar.db"
"""Nome do arquivo do banco, criado no diretório de execução da aplicação."""

SQLITE_URL: str = f"sqlite:///{SQLITE_FILE_NAME}"
"""URL de conexão no formato esperado pelo SQLAlchemy."""

engine = create_engine(
    SQLITE_URL,
    # O SQLite bloqueia o uso da conexão por outras threads por padrão, mas o
    # FastAPI atende requisições em threads distintas.
    connect_args={"check_same_thread": False},
    # TODO: desativar o log de SQL em produção.
    echo=True,
)
"""Engine compartilhado por toda a aplicação."""


def create_db_and_tables() -> None:
    """Cria no banco as tabelas de todos os modelos SQLModel registrados.

    Deve ser chamada na inicialização da aplicação (por exemplo, no
    `lifespan`), depois que os modelos forem importados. Tabelas já
    existentes não são alteradas.
    """
    SQLModel.metadata.create_all(engine)


def get_session() -> Iterator[Session]:
    """Fornece uma sessão do banco de dados por requisição.

    Pensada para uso como dependência do FastAPI (`Depends(get_session)`).
    A sessão é fechada automaticamente ao fim da requisição.

    Yields:
        Session: sessão ativa do SQLModel vinculada ao engine da aplicação.
    """
    with Session(engine) as session:
        yield session