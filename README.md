---
title: backend/
tags:
  - root
  - backend
aliases:
  - Backend
  - Monitoramento de Geração Solar
---

# Backend: Monitoramento de Geração Solar

API REST para cadastrar instalações fotovoltaicas, registrar a energia gerada por dia em cada uma e comparar essa geração com a radiação solar do local, obtida da [Open-Meteo](https://open-meteo.com/).

Trabalho final de **Programação Avançada 2026.2** (IFCE, Engenharia de Mecatrônica), proposta 19.

> [!NOTE]
> Este repositório contém apenas o backend. O frontend (React + Vite) consome esta API pela porta `5173`.

## Tecnologias

| Ferramenta                                 | Papel no projeto                                                     |
| :----------------------------------------- | :------------------------------------------------------------------- |
| [FastAPI](https://fastapi.tiangolo.com/)   | Framework web: rotas, validação de entrada e documentação automática |
| [SQLModel](https://sqlmodel.tiangolo.com/) | Une Pydantic (validação) e SQLAlchemy (banco) em uma só classe       |
| SQLite                                     | Banco em arquivo único (`solar.db`), sem servidor para instalar      |
| [httpx](https://www.python-httpx.org/)     | Cliente HTTP usado para consultar a Open-Meteo                       |
| [pytest](https://docs.pytest.org/)         | Testes automatizados, com banco em memória e API externa simulada    |

## Funcionamento

A API é organizada em camadas. Cada camada conhece apenas a de baixo, o que facilita testar e alterar uma parte sem mexer nas outras.

```mermaid
flowchart LR
    F[Frontend<br/>React + Vite] -->|HTTP / JSON| R[routers/<br/>rotas]
    R -->|valida com| S[schemas/<br/>contrato HTTP]
    R -->|lê e grava| M[models/<br/>tabelas]
    M --> DB[(db/<br/>solar.db)]
    R -->|consulta| SV[services/<br/>Open-Meteo]
    SV -->|HTTPS| OM([API Open-Meteo])
```

1. O frontend envia uma requisição, por exemplo `POST /generation-readings/`.
2. A rota valida o corpo com um **schema**. Dados inválidos são recusados com **422** antes de chegar ao banco.
3. O schema é convertido em **model** e gravado no SQLite pela sessão do banco.
4. A resposta passa por um schema de leitura, que define exatamente quais campos o cliente recebe.

### Modelo de dados

Relacionamento **1:N**: uma instalação fotovoltaica possui várias leituras; cada leitura pertence a uma única instalação.

```mermaid
erDiagram
    solar_plant ||--o{ generation_reading : "possui"
    solar_plant {
        int id PK
        string name
        float power_kwp
        float latitude
        float longitude
    }
    generation_reading {
        int id PK
        int solar_plant_id FK
        date reading_date
        float energy_kwh
        string notes
    }
```

Ao excluir uma instalação fotovoltaica, suas leituras são excluídas junto (exclusão em cascata). Cada instalação admite no máximo uma leitura por dia.

## Estrutura

```text
backend/
├── app/            # Código da API
│   ├── main.py     # Cria o app, registra rotas, CORS e ciclo de vida
│   ├── deps.py     # Dependências injetadas: sessão do banco e cliente HTTP
│   ├── messages.py # Textos exibidos pela API (erros, logs, /docs)
│   ├── db/         # Conexão com o SQLite
│   ├── models/     # Tabelas do banco
│   ├── schemas/    # Formato da entrada e da saída da API
│   ├── routers/    # Endpoints (CRUDs e radiação solar)
│   └── services/   # Integração com a Open-Meteo
├── tests/          # Testes automatizados
├── pytest.ini      # Configuração do pytest
└── requirements.txt
```

### `app/`

Toda a lógica da API. A separação entre `models/` e `schemas/` é a decisão central do projeto: o **model** descreve como o dado é guardado; o **schema** descreve o que o cliente pode enviar e receber. Por isso o `id` aparece na resposta, mas não é aceito na criação. Detalhes em [app/](./app/README.md).

### `tests/`

Os testes não alteram o `solar.db` nem acessam a internet:

- Cada teste recebe um **SQLite em memória** novo, descartado ao final;
- A Open-Meteo API é **simulada** com `httpx.MockTransport`, que devolve respostas definidas no próprio teste.

Assim, os testes são rápidos, repetíveis e independentes entre si. Detalhes em [tests/](./tests/README.md).

## Execução

Requer **Python 3.10 ou superior** (o código usa `X | None` e `zip(..., strict=True)`).

```bash
# 1. Criar e ativar o ambiente virtual
python -m venv .venv
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # Linux / macOS

# 2. Instalar as dependências
pip install -r requirements.txt

# 3. Iniciar o servidor (o solar.db é criado na primeira execução)
uvicorn app.main:app --reload
```

| Endereço | Conteúdo |
| :--- | :--- |
| http://127.0.0.1:8000/ | Verificação de status |
| http://127.0.0.1:8000/docs | Documentação interativa (Swagger) |
| http://127.0.0.1:8000/redoc | Documentação em leitura (ReDoc) |

### Testes

```bash
pytest -v
```

## Endpoints

| Recurso | Rota base | Operações |
| :--- | :--- | :--- |
| Instalações | `/solar-plants` | CRUD completo, com paginação |
| Leituras | `/generation-readings` | CRUD completo, com filtros por instalação e período |
| Radiação solar | `/solar-plants/{id}/solar-radiation` | Consulta à Open-Meteo |

A lista completa, com códigos de resposta, está em [routers/](./app/routers/README.md).

## Links

- [app/](./app/README.md)
- [tests/](./tests/README.md)