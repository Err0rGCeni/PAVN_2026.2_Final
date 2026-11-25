---
title: app/routers/
tags:
  - backend
  - fastapi
  - routers
aliases:
  - Rotas
---

# app/routers/

Rotas CRUD da API. Cada entidade tem o próprio router, e o `__init__.py` reúne todos em um único `api_router`, registrado no `main.py`.

> [!note] Documento provisório
> Pendente: autenticação e endpoints de agregação (totais e médias de geração).

## Estrutura

| Arquivo | Responsabilidade |
| :--- | :--- |
| `__init__.py` | Junta os routers em `api_router` |
| `solar_plants.py` | CRUD de usinas (`/solar-plants`) |
| `generation_readings.py` | CRUD de leituras diárias (`/generation-readings`) |

## Endpoints

### Usinas (`/solar-plants`)

| Método | Rota | Descrição | Sucesso | Erros |
| :--- | :--- | :--- | :---: | :--- |
| `POST` | `/` | Cadastra uma usina | 201 | 422 |
| `GET` | `/` | Lista com paginação (`offset`, `limit`) | 200 | 422 |
| `GET` | `/{plant_id}` | Busca pelo id | 200 | 404 |
| `PATCH` | `/{plant_id}` | Atualiza só os campos enviados | 200 | 404, 422 |
| `DELETE` | `/{plant_id}` | Exclui a usina e suas leituras | 204 | 404 |

### Leituras (`/generation-readings`)

| Método | Rota | Descrição | Sucesso | Erros |
| :--- | :--- | :--- | :---: | :--- |
| `POST` | `/` | Registra a leitura diária de uma usina | 201 | 409, 422 |
| `GET` | `/` | Lista por data, com filtros (`solar_plant_id`, `start_date`, `end_date`) e paginação | 200 | 422 |
| `GET` | `/{reading_id}` | Busca pelo id | 200 | 404 |
| `PATCH` | `/{reading_id}` | Atualiza só os campos enviados | 200 | 404, 409, 422 |
| `DELETE` | `/{reading_id}` | Exclui a leitura | 204 | 404 |

## Códigos de erro

| Código | Quando ocorre |
| :---: | :--- |
| 404 | O recurso da URL não existe |
| 409 | A usina já tem uma leitura na mesma data |
| 422 | Dados inválidos, `null` em campo obrigatório, usina informada inexistente ou período invertido |

## Convenções

- Os endpoints recebem a sessão por `SessionDep` (`app/deps.py`).
- A entrada é validada pelos schemas `Create` e `Update`, e a resposta é filtrada pelo schema `Read` (`response_model`).
- A documentação interativa fica em `/docs` (Swagger) e `/redoc`.

## Links

- [routers/generation_reading.py](generation_readings.py)
- [routers/solar_plant.py](solar_plants.py)
- [app/models/](../models/README.md)
- [app/schemas](../schemas/README.md)