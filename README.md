---
title: Monitoramento de Geração Solar
tags:
  - root
aliases:
  - Projeto Final
---

# Monitoramento de Geração Solar

Aplicação web para cadastrar instalações fotovoltaicas, registrar a energia gerada por dia e compará-la com a radiação solar do local, obtida da [Open-Meteo](https://open-meteo.com/).

Trabalho final de **Programação Avançada 2026.2** (IFCE, Engenharia de Mecatrônica), proposta 19.

## Estrutura

| Pasta | Conteúdo | Tecnologias |
| :--- | :--- | :--- |
| [backend/](./backend/README.md) | API REST e banco de dados | FastAPI, SQLModel, SQLite |
| [frontend/](./frontend/README.md) | Interface web | React, TypeScript, Vite, Plotly |

```mermaid
flowchart LR
    F["frontend<br/>porta 5173"] -->|HTTP / JSON| B["backend<br/>porta 8000"]
    B --> DB[(SQLite)]
    B -->|HTTPS| O([Open-Meteo])
```

## Como executar

Requisitos: Python 3.10 ou superior e Node.js 20.19+ ou 22.12+. Use **dois terminais**, ambos abertos na raiz do repositório.

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # Linux / macOS
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Usar apenas a linha de ativação do SO utilizado.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

| Endereço | Conteúdo |
| :--- | :--- |
| http://localhost:5173 | Aplicação |
| http://localhost:8000/docs | Documentação interativa da API |

## Executar com Docker (opcional)

Alternativa à execução manual. Com o Docker Desktop aberto, na raiz do repositório:

```bash
docker compose up --build -d   # inicia em segundo plano
docker compose down            # encerra, mantendo os dados
```

Acessar http://localhost:5173 (aplicação) e http://localhost:8000/docs (API). O banco fica no volume `solar-data`, separado do `solar.db` da execução manual.

> [!TIP]
> No Windows, os containers ficarem no estado `Created` e não progrediram. Abrir o Docker Desktop como administrador solucionou.

> [!WARNING]
> `docker compose down -v` apaga o volume e todos os dados.

## Links

- [Backend](./backend/README.md)
- [Frontend](./frontend/README.md)
