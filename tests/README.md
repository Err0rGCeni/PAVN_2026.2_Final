---
title: tests/
tags:
  - tests
  - pytest
aliases:
  - Testes
---

# tests/

Testes unitários do banco de dados, dos modelos e dos schemas. Usam um SQLite em memória por teste, então não alteram o `solar.db`.

## Execução

A partir da raiz do backend, com o ambiente virtual ativo:

```bash
pip install -r requirements.txt
pytest -v
```

O `pytest.ini` já configura `pythonpath = .` e `testpaths = tests`.

## Arquivos

| Arquivo | O que cobre |
| :--- | :--- |
| `conftest.py` | Fixtures `engine` (SQLite em memória), `session` e `plant` |
| `test_database.py` | Criação das tabelas, `PRAGMA foreign_keys`, caminho do banco e sessão |
| `test_models.py` | Cascata (ORM e banco), FK inválida e leitura única por usina e dia |
| `test_schemas.py` | Limites dos campos e rejeição de `null` nos `Update` |
| `test_routers.py` | Rotas CRUD: 201, 204, 404, 409, 422, filtros e cascata pela API |

## Links

- [Banco de dados](../app/db/README.md)
- [Modelos](../app/models/README.md)
- [Schemas](../app/schemas/README.md)
- [conftest.py](conftest.py)
- [test_database.py](test_database.py)
- [test_models.py](test_models.py)
- [test_schemas.py](test_schemas.py)
- [test_routers.py](test_routers.py)
