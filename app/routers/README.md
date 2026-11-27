---
title: app/routers/
tags:
  - backend
  - fastapi
  - routers
aliases:
  - Rotas
  - Endpoints
---

# app/routers/

Endpoints da API: os CRUDs de instalações e de leituras e a consulta de radiação solar. Cada recurso tem seu próprio router, e o `__init__.py` reúne todos em um único `api_router`, registrado no `main.py`.

## Estrutura

| Arquivo | Responsabilidade |
| :--- | :--- |
| `__init__.py` | Junta os routers em `api_router` |
| `solar_plants.py` | CRUD de instalações (`/solar-plants`) |
| `generation_readings.py` | CRUD de leituras diárias (`/generation-readings`) |
| `solar_radiation.py` | Radiação solar no local da instalação, via Open-Meteo |

## Endpoints

### Instalações (`/solar-plants`)

| Método | Rota | Descrição | Sucesso | Erros |
| :--- | :--- | :--- | :---: | :--- |
| `POST` | `/` | Cadastra uma instalação | 201 | 422 |
| `GET` | `/` | Lista em ordem de id, com paginação (`offset`, `limit`) | 200 | 422 |
| `GET` | `/{plant_id}` | Busca pelo id | 200 | 404 |
| `PATCH` | `/{plant_id}` | Atualiza só os campos enviados | 200 | 404, 422 |
| `DELETE` | `/{plant_id}` | Exclui a instalação e suas leituras | 204 | 404 |

### Leituras (`/generation-readings`)

| Método | Rota | Descrição | Sucesso | Erros |
| :--- | :--- | :--- | :---: | :--- |
| `POST` | `/` | Registra a leitura diária de uma instalação | 201 | 409, 422 |
| `GET` | `/` | Lista por data, com filtros (`solar_plant_id`, `start_date`, `end_date`) e paginação | 200 | 422 |
| `GET` | `/{reading_id}` | Busca pelo id | 200 | 404 |
| `PATCH` | `/{reading_id}` | Atualiza só os campos enviados | 200 | 404, 409, 422 |
| `DELETE` | `/{reading_id}` | Exclui a leitura | 204 | 404 |

### Radiação solar (`/solar-plants/{plant_id}/solar-radiation`)

| Método | Rota | Descrição | Sucesso | Erros |
| :--- | :--- | :--- | :---: | :--- |
| `GET` | `/{plant_id}/solar-radiation` | Radiação diária (`past_days` 0–92, `forecast_days` 0–16) | 200 | 404, 422, 502, 504 |

### Códigos de erro

| Código | Nome | Quando ocorre |
| :---: | :--- | :--- |
| 404 | Not Found | O recurso indicado **na URL** não existe |
| 409 | Conflict | A instalação já tem uma leitura na mesma data |
| 422 | Unprocessable Content | Dados inválidos, `null` em campo obrigatório, instalação informada **no corpo** inexistente, período invertido ou vazio |
| 502 | Bad Gateway | A Open-Meteo falhou ou devolveu uma resposta inesperada |
| 504 | Gateway Timeout | A Open-Meteo não respondeu dentro do tempo limite |

> [!NOTE]
> Totais e médias de geração não têm rota própria: o frontend os calcula a partir das listas já carregadas, como sugere o enunciado.

## Funcionamento

### Anatomia de uma rota

```python
@router.post("/", response_model=SolarPlantRead, status_code=status.HTTP_201_CREATED)
def create_solar_plant(plant_in: SolarPlantCreate, session: SessionDep) -> SolarPlant:
```

| Parte | Função |
| :--- | :--- |
| `@router.post("/")` | Método HTTP e caminho, somado ao `prefix` do router |
| `response_model` | Schema que filtra a resposta |
| `status_code` | Código de sucesso, quando não é o padrão 200 |
| `plant_in: SolarPlantCreate` | Corpo da requisição, validado pelo schema |
| `session: SessionDep` | Dependência injetada pelo FastAPI |
| `-> SolarPlant` | Tipo devolvido pela função, para o verificador de tipos |

O FastAPI decide a origem de cada parâmetro pelo tipo: um schema vem do **corpo**; um nome presente no caminho (`{plant_id}`) vem da **URL**; os demais tipos simples vêm da **query string** (`?offset=0&limit=10`).

### Cadastro de uma leitura

Cada verificação tem seu próprio código de erro:

```mermaid
flowchart TD
    A[POST /generation-readings/] --> B{Corpo válido?}
    B -- não --> E1[422: regra do schema]
    B -- sim --> C{Instalação existe?}
    C -- não --> E2[422: instalação informada não existe]
    C -- sim --> D{commit}
    D -- IntegrityError --> E3[409: leitura já existe na data]
    D -- ok --> F[201 + leitura com id]
```

## Conceitos

### `APIRouter`, `prefix` e `tags`

Um router agrupa rotas de um mesmo recurso. O `prefix` evita repetir o início do caminho, e as `tags` agrupam as rotas na documentação `/docs`:

```python
router = APIRouter(prefix="/solar-plants", tags=[messages.TAG_SOLAR_PLANTS])

@router.get("/{plant_id}")  # caminho final: /solar-plants/{plant_id}
```

`solar_plants.py` e `solar_radiation.py` usam o mesmo `prefix` sem conflito, porque os caminhos completos são diferentes.

### 404 ou 422 para instalação inexistente

O código depende de **onde** o id aparece:

| Requisição | Id na | Código | Motivo |
| :--- | :--- | :---: | :--- |
| `GET /solar-plants/999` | URL | 404 | O recurso pedido não existe |
| `POST /generation-readings/` com `"solar_plant_id": 999` | Corpo | 422 | O recurso existe; o **dado** enviado é inválido |

### Funções auxiliares

Trechos repetidos ficam em funções no topo de cada arquivo:

| Função | Uso |
| :--- | :--- |
| `get_plant_or_404` | Busca a instalação ou responde 404; usada também por `solar_radiation.py` |
| `get_reading_or_404` | Busca a leitura ou responde 404 |
| `save_reading` | Grava a leitura e converte `IntegrityError` em 409 |

Em `save_reading`, o `session.rollback()` após a falha descarta a transação com erro. Sem ele, a sessão ficaria inutilizável até o fim da requisição.

### Paginação com ordem definida

```python
offset: Annotated[int, Query(ge=0)] = 0
limit: Annotated[int, Query(ge=1, le=100)] = 100
```

`offset` pula registros e `limit` limita a quantidade; o teto de 100 impede que um cliente peça a tabela inteira. As duas listagens usam `order_by`, porque sem ordem explícita o banco pode devolver as linhas em qualquer ordem, e a mesma linha poderia aparecer em duas páginas. Nas leituras, o `id` desempata leituras de instalações diferentes na mesma data.

### Erros de API externa: 502 e 504

Nesses casos, a API funciona como intermediária (*gateway*) entre o frontend e a Open-Meteo. Os códigos 5xx de gateway indicam que a falha não está na requisição do cliente nem no próprio backend, mas no serviço consultado. A rota só converte as exceções do serviço em códigos HTTP; detectar a falha é tarefa de [services/](../services/README.md).

### `def` e não `async def`

As rotas são síncronas porque a sessão do SQLModel é síncrona. O FastAPI executa rotas `def` em um *pool* de threads, sem travar o servidor. Usar `async def` com chamadas síncronas ao banco travaria o laço de eventos e as demais requisições esperariam.

## Uso

Teste as rotas pela documentação interativa em http://127.0.0.1:8000/docs, ou pelo terminal:

```bash
# Cadastrar uma instalação
curl -X POST http://127.0.0.1:8000/solar-plants/ \
  -H "Content-Type: application/json" \
  -d '{"name": "Bloco C", "power_kwp": 5.0, "latitude": -3.73, "longitude": -38.52}'

# Listar as leituras de novembro da instalação 1
curl "http://127.0.0.1:8000/generation-readings/?solar_plant_id=1&start_date=2026-11-01&end_date=2026-11-30"

# Radiação dos últimos 7 dias e de hoje
curl "http://127.0.0.1:8000/solar-plants/1/solar-radiation?past_days=7&forecast_days=1"
```

No Windows PowerShell, use `curl.exe` em vez de `curl` (que é um apelido do `Invoke-WebRequest`), e as continuações `\` devem ser removidas, deixando o comando em uma linha.

> [!TIP]
> As rotas de coleção terminam em barra: `/solar-plants/`. Uma chamada sem a barra recebe um redirecionamento **307** antes da resposta. No frontend, use sempre a barra final para evitar a requisição extra.

## Links

- [app/](../README.md)
- [schemas/](../schemas/README.md)
- [models/](../models/README.md)
- [services/](../services/README.md)
- [solar_plants.py](./solar_plants.py)
- [generation_readings.py](./generation_readings.py)
- [solar_radiation.py](./solar_radiation.py)
- [Routers no FastAPI](https://fastapi.tiangolo.com/tutorial/bigger-applications/)