---
title: db/
tags:
  - db
  - sqlite
  - sqlmodel
aliases:
  - Banco de dados
---

# `db/`

Camada de acesso ao banco de dados. Concentra a configuração do SQLite (`solar.db`), a criação das tabelas e a dependência `get_session`, injetada nas rotas do FastAPI.

## Visão geral

| Item | Descrição |
| --- | --- |
| Banco | SQLite (arquivo `solar.db`, criado no diretório de execução) |
| ORM | SQLModel (sobre SQLAlchemy) |
| Arquivo principal | [`database.py`](database.py) |

## Notas Conceituais

### 1. Engine

O `engine` (criado via `create_engine`) é o objeto central que gerencia a comunicação de baixo nível com o banco de dados. Ele não executa consultas diretamente — esse é o papel da `Session` —, mas funciona como uma **fábrica de conexões** que sabe onde o banco está (`SQLITE_URL`) e como traduzir comandos Python para o dialeto SQL específico (SQLite).

- **Ciclo de vida:** É criado uma única vez na inicialização do módulo e compartilhado por toda a aplicação.
- **Diferença para `Session`:** O `engine` é a infraestrutura permanente de conexão; a `Session` é uma conversa temporária aberta sobre essa infraestrutura para ler ou gravar dados em uma requisição específica.

### 2. Dependência FastAPI

O **FastAPI** executa o gerador até o `yield` antes de entrar na rota, injeta a `session` no endpoint e, assim que a resposta é enviada (mesmo se der erro), retoma o gerador para sair do bloco `with` e fechar a conexão.

## Componentes

- `engine`: conexão com o banco. Usa `check_same_thread=False`, porque o FastAPI atende requisições em threads diferentes, e `echo=True` para logar o SQL (desativar em produção).
- `create_db_and_tables()`: cria as tabelas de todos os modelos SQLModel já importados. Tabelas existentes não são alteradas.
- `get_session()`: gerador que fornece uma `Session` por requisição e a fecha ao final.

## Links

- [database.py](database.py) - Configuração da conexão com o banco de dados SQLite.
- [main.py](../main.py) - `lifespan` chama `create_db_and_tables`
