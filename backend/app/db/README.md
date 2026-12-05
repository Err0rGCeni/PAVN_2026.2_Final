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

Configuração do banco **SQLite** usado pela API: onde fica o arquivo, como as conexões são abertas, como as tabelas são criadas e como cada requisição recebe sua sessão. As tabelas em si são definidas em [models/](../models/README.md).

## Estrutura

| Item          | Responsabilidade                                       |
| :------------ | :----------------------------------------------------- |
| `__init__.py` | Expõe `engine`, `create_db_and_tables` e `get_session` |
| `database.py` | Implementação                                          |

| Objeto em `database.py`       | Função                                                     |
| :---------------------------- | :--------------------------------------------------------- |
| `SQLITE_FILE_PATH`            | Caminho absoluto do `solar.db`, na raiz do backend         |
| `engine`                      | Ponto central de acesso ao banco; gerencia as conexões     |
| `_enable_sqlite_foreign_keys` | Ativa a verificação de chaves estrangeiras em toda conexão |
| `create_db_and_tables()`      | Cria as tabelas registradas; chamada no `lifespan`         |
| `get_session()`               | Entrega uma sessão por requisição e a fecha ao final       |

## Como funciona

### Engine, conexão e sessão

Três objetos com papéis diferentes, do mais duradouro ao mais curto:

```mermaid
flowchart LR
    E["engine<br/>(um por processo)"] -->|abre| C["conexão SQLite<br/>(reaproveitada pelo pool)"]
    C -->|evento connect| P["PRAGMA foreign_keys=ON"]
    S["Session<br/>(uma por requisição)"] -->|usa| C
    S -->|add / commit / exec| DB[(solar.db)]
```

| Objeto    | Vida útil                              | Analogia     |
| :-------- | :------------------------------------- | :----------- |
| `engine`  | Toda a execução do servidor            | A central    |
| Conexão   | Reaproveitada entre requisições (pool) | Uma linha    |
| `Session` | Uma requisição                         | Uma operação |

A sessão acumula as alterações (`add`) e só as grava no `commit`. Se algo falhar antes disso, nada é gravado.

### Sessão por requisição

```mermaid
sequenceDiagram
    participant F as FastAPI
    participant G as get_session()
    participant R as Rota
    F->>G: chama a dependência
    G->>G: with Session(engine) as session
    G-->>R: yield session
    R->>R: consulta, add, commit
    R-->>F: resposta
    F->>G: retoma após o yield
    G->>G: sai do with: sessão fechada
```

O `yield` divide `get_session()` em duas partes: antes dele, prepara a sessão; depois, o bloco `with` a fecha, mesmo se a rota lançar uma exceção.

## Conceitos

### Chaves estrangeiras no SQLite

Por compatibilidade com versões antigas, o SQLite **ignora** `FOREIGN KEY` e `ON DELETE CASCADE` até receber `PRAGMA foreign_keys=ON`, e essa configuração vale por conexão, não pelo arquivo. Por isso o comando roda em um listener do evento `connect`: toda conexão nova já nasce com a verificação ligada.

Sem ele, uma leitura com `solar_plant_id` inexistente seria gravada, e excluir uma instalação pelo banco deixaria leituras órfãs.

O listener é registrado na classe `Engine`, e não no objeto `engine`, então vale para **qualquer** engine do processo, inclusive os bancos em memória dos testes. O `isinstance(..., SQLite3Connection)` impede que o comando seja enviado a outro tipo de banco.

### `check_same_thread=False`

O módulo `sqlite3` do Python, por padrão, só permite usar uma conexão na thread que a criou. O FastAPI executa rotas síncronas (`def`) em threads diferentes, e o pool reaproveita conexões entre elas. A opção desliga essa trava; é seguro aqui porque cada requisição usa sua própria sessão.

### Caminho absoluto

```python
BASE_DIR: Path = Path(__file__).resolve().parents[2]
```

`__file__` é `app/db/database.py`; `parents[0]` é `app/db/`, `parents[1]` é `app/` e `parents[2]` é a raiz do backend. Com um caminho relativo como `sqlite:///solar.db`, o arquivo seria criado na pasta de onde o `uvicorn` fosse executado, e rodar de outra pasta criaria um banco novo e vazio.

### Sem migrações

`create_all` cria apenas as tabelas que **não existem**. Se um model ganhar ou perder um campo, a tabela antiga continua igual e a API passa a falhar ao ler ou gravar.

## Uso

Nas rotas, receba a sessão pelo alias definido em `app/deps.py`:

```python
from app.deps import SessionDep


@router.get("/solar-plants/")
def list_solar_plants(session: SessionDep) -> Sequence[SolarPlant]:
    return session.exec(select(SolarPlant)).all()
```

Para ver no terminal o SQL gerado pelo SQLAlchemy, define-se `SQL_ECHO=1` antes de iniciar o servidor:

```bash
# PowerShell
$env:SQL_ECHO = "1"; uvicorn app.main:app --reload

# Bash
SQL_ECHO=1 uvicorn app.main:app --reload
```

A variável é lida na importação do módulo, então só tem efeito ao iniciar o servidor. No PowerShell, ela continua definida até fechar o terminal; remova com `Remove-Item Env:SQL_ECHO`.

Para recriar o banco após alterar um model:

```bash
# PowerShell
Remove-Item solar.db

# Bash
rm solar.db
```

> [!WARNING]
> Apagar o `solar.db` remove todas as instalações e leituras cadastradas.

## Links

- [app/](../README.md)
- [models/](../models/README.md)
- [database.py](./database.py)
- [Documentação do SQLModel](https://sqlmodel.tiangolo.com/)
- [Chaves estrangeiras no SQLite](https://www.sqlite.org/foreignkeys.html)