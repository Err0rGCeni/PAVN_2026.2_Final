# app/db/__init__.py
"""Camada de acesso ao banco de dados (engine, criação de tabelas e sessão)."""

from .database import create_db_and_tables, engine, get_session

__all__ = ["create_db_and_tables", "engine", "get_session"]
