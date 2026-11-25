# app/main.py
"""Ponto de entrada da API REST.

Inicializa a aplicação FastAPI, configura as políticas de acesso (CORS)
e gerencia o ciclo de vida do banco de dados.
"""

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (registra as tabelas no metadata do SQLModel)
from app.db import create_db_and_tables
from app.routers import api_router

# O uvicorn só configura os próprios loggers; usar "uvicorn.error" garante que
# as mensagens apareçam no terminal junto com os logs do servidor.
logger = logging.getLogger("uvicorn.error")

# "localhost" e "127.0.0.1" são origens diferentes para o navegador.
ALLOWED_ORIGINS: list[str] = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Gerencia o ciclo de vida (startup e shutdown) da aplicação.

    Args:
        _app: Instância do FastAPI (não utilizada, exigida pela assinatura).

    Yields:
        None: controle devolvido ao FastAPI enquanto a aplicação está ativa.
    """
    create_db_and_tables()
    yield
    logger.info("~=~= Encerrando a aplicação...~=~=")


app = FastAPI(
    title="Monitoramento de Geração Solar",
    description="API para cadastro de usinas fotovoltaicas e registro da geração",
    version="0.1.0",
    lifespan=lifespan
)
app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health_check() -> dict[str, str]:
    """Rota simples para verificar se o servidor está ativo.

    Returns:
        dict[str, str]: mensagem de status da API.
    """
    return {"status": "API de Monitoramento Solar ativa"}
