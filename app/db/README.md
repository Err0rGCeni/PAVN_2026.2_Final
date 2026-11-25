---
title: app/db/
tags:
  - backend
  - database
  - sqlite
aliases:
  - Banco de dados
---

# app/db/

Configuração do banco **SQLite** usado pela API.

## O que tem aqui

| Item | Descrição |
| :--- | :--- |
| `engine` | Conexão com `solar.db`, sempre na raiz do backend |
| `create_db_and_tables()` | Cria as tabelas registradas; chamada no `lifespan` |
| `get_session()` | Gerador de sessão por requisição |
| `_enable_sqlite_foreign_keys` | Listener que executa `PRAGMA foreign_keys=ON` em toda conexão |

## Pontos importantes

- **Chaves estrangeiras.** O SQLite ignora FKs por padrão. O listener as ativa em qualquer engine do processo, inclusive nos testes. Sem ele, uma leitura com `solar_plant_id` inexistente seria gravada.
- **Caminho fixo.** O arquivo `solar.db` não depende do diretório em que o servidor é iniciado.
- **Log de SQL.** Desligado por padrão. Ative com a variável de ambiente `SQL_ECHO=1`.
- **Sem migrações.** `create_all` não altera tabelas existentes. Ao mudar um modelo, apague o `solar.db` local.

## Uso nas rotas

Use o alias definido em `app/api/deps.py`:

```python
from app.api.deps import SessionDep

@router.get("/solar-plants")
def list_plants(session: SessionDep) -> list[SolarPlantRead]:
    ...
```

## Links

- [database.py](database.py)
