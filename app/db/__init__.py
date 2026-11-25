# app/db/__init__.py
"""Camada de persistência e acesso ao banco de dados.

Reexporta a interface pública de configuração, criação de tabelas e
gerenciamento de sessões definida em `database.py`.
"""

from .database import create_db_and_tables, engine, get_session

__all__ = [
    "create_db_and_tables",
    "engine",
    "get_session",
]