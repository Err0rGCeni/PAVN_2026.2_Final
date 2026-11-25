---
title: app/
tags:
  - main app
aliases:
  - Aplicativos
---
# `app/`

Diretório raiz da lógica de funcionamento da API de backend.

## Notas Conceituais

### 1. Ciclo de Vida com `@asynccontextmanager`
O decorador `@asynccontextmanager` (de `contextlib`) transforma uma função assíncrona em um gerenciador de contexto (`async with`), permitindo dividir a execução em duas fases usando `yield`:

```python
@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()  # 1. Startup: roda antes da API aceitar requisições
    yield                   # Pausa enquanto a API está no ar
    print("---\tEncerrando a aplicação...\t---") # 2. Shutdown: roda ao desligar o servidor
```

### 2. Importação por Efeito Colateral (import app.models)
Mesmo sem ser referenciado diretamente no código, `app.models` precisa ser importado antes de `create_db_and_tables()`. É no momento da importação que o Python carrega as classes das tabelas no `SQLModel.metadata`.

### 3. Configuração de CORS (CORSMiddleware)
Navegadores bloqueiam requisições entre origens diferentes (portas distintas). O CORSMiddleware autoriza explicitamente o front-end rodando em http://localhost:5173 (padrão do Vite) a consumir os endpoints desta API.

## Links

- [main.py](./main.py) - Executável por `uvicorn app.main:app --reload`
- [deps.py](./deps.py)
- [db/](/app/db/README.md) - Configuração da engine e gerenciamento de sessões do banco de dados.
- [models/](/app/models/README.md) - Entidades e mapeamento das tabelas do banco (SQLModel).
- [routers/](/app/routers/README.md) - 
