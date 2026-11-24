---
title: db/
tags:
  - db
  - sqlite
  - sqlmodel
aliases:
  - Banco de dados
---

# db/

Camada de acesso ao banco de dados. Concentra a configuração do SQLite (`solar.db`), a criação das tabelas e a dependência `get_session`, injetada nas rotas do FastAPI.

## Visão geral

| Item | Descrição |
| --- | --- |
| Banco | SQLite (arquivo `solar.db`, criado no diretório de execução) |
| ORM | SQLModel (sobre SQLAlchemy) |
| Arquivo principal | [`database.py`](database.py) |

## Componentes

- `engine`: conexão com o banco. Usa `check_same_thread=False`, porque o FastAPI atende requisições em threads diferentes, e `echo=True` para logar o SQL (desativar em produção).
- `create_db_and_tables()`: cria as tabelas de todos os modelos SQLModel já importados. Tabelas existentes não são alteradas.
- `get_session()`: gerador que fornece uma `Session` por requisição e a fecha ao final.

## Exemplo de uso

```python
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI
from sqlmodel import Session

from app.db.database import create_db_and_tables, get_session


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()  # modelos já importados
    yield


app = FastAPI(lifespan=lifespan)
SessionDep = Annotated[Session, Depends(get_session)]
```

## Links

- [database.py](database.py)