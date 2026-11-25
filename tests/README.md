---
title: tests/
tags:
  - tests
  - pytest
aliases:
  - Testes
---

# tests/

Testes unitários das camadas de banco de dados e modelos. Usam um SQLite em memória (fixture `session`), então não alteram o `solar.db`.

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
| `conftest.py` | Fixture `session` com banco em memória |
| `test_models.py` | Relacionamento 1:N e exclusão em cascata |
| `test_database.py` | Criação das tabelas e ciclo de vida da sessão |

## Links

```
- [Banco de dados](../app/db/README.md)
- [Modelos](../app/models/README.md)
```

- [conftest.py](conftest.py)
- [test_database.py](test_database.py)
- [test_models.py](test_models.py)
