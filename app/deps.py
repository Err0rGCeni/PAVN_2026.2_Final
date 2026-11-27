# app/deps.py
"""Dependências reutilizadas pelos endpoints da API."""

from collections.abc import Iterator
from typing import Annotated

import httpx
from fastapi import Depends
from sqlmodel import Session

from app.db import get_session
from app.services import OPEN_METEO_TIMEOUT

SessionDep = Annotated[Session, Depends(get_session)]
"""Sessão do banco injetada por requisição.

Exemplo:
    >>> @router.get("/solar-plants")
    ... def list_plants(session: SessionDep) -> list[SolarPlantRead]: ...
"""


def get_http_client() -> Iterator[httpx.Client]:
    """Fornece um cliente HTTP por requisição, fechado ao final dela.

    Yields:
        httpx.Client: cliente com o tempo limite das APIs externas.
    """
    with httpx.Client(timeout=OPEN_METEO_TIMEOUT) as client:
        yield client


HttpClientDep = Annotated[httpx.Client, Depends(get_http_client)]
"""Cliente HTTP para APIs externas, substituível nos testes."""