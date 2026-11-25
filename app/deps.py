# app/api/deps.py
"""Dependências reutilizadas pelos endpoints da API."""

from typing import Annotated

from fastapi import Depends
from sqlmodel import Session

from app.db import get_session

SessionDep = Annotated[Session, Depends(get_session)]
"""Sessão do banco injetada por requisição.

Exemplo:
    >>> @router.get("/solar-plants")
    ... def list_plants(session: SessionDep) -> list[SolarPlantRead]: ...
"""
