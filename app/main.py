# app/main.py
"""Ponto de entrada da API REST.

Inicializa a aplicação FastAPI, configura políticas de acesso (CORS)
e gerencia o ciclo de vida do banco de dados.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db import create_db_and_tables
import app.models  # Efeito colateral: registra as tabelas no metadata do SQLModel


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gerencia o ciclo de vida (startup e shutdown) da aplicação."""
    create_db_and_tables()
    yield
    print("---\tEncerrando a aplicação...\t---")


app = FastAPI(title="Monitoramento de Geração Solar", lifespan=lifespan)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health_check():
    """Rota simples para verificar se o servidor está ativo."""
    return {"status": "API de Monitoramento Solar ativa"}