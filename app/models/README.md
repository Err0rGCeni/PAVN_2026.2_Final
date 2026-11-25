---
title: models/
tags:
  - models
  - sqlmodel
  - sqlite
aliases:
  - Modelos
---

# `models/`

Modelos SQLModel da aplicação. Cada classe com `table=True` representa uma tabela do SQLite; juntas, formam um relacionamento **1:N** (uma usina possui várias leituras).

## Relacionamento

```mermaid
erDiagram
    SOLAR_PLANT ||--o{ GENERATION_READING : "possui"
    SOLAR_PLANT {
        int id PK
        string name
        float power_kwp
        float latitude
        float longitude
    }
    GENERATION_READING {
        int id PK
        date reading_date
        float energy_kwh
        string notes
        int solar_plant_id FK
    }
```

## Usina solar — `SolarPlant`

Tabela `solar_plant`.

| Campo       | Tipo    | Restrição                      | Observações                             |
| :---------- | :------ | :----------------------------- | :-------------------------------------- |
| `id`        | `int`   | Chave primária                 | Gerada automaticamente                  |
| `name`      | `str`   | 1 a 100 caracteres             | Ex.: `"Telhado do bloco C"`             |
| `power_kwp` | `float` | `> 0`                          | Potência instalada, em kWp              |
| `latitude`  | `float` | `-90` a `90`                   | Graus decimais                          |
| `longitude` | `float` | `-180` a `180`                 | Graus decimais                          |

## Leitura de geração — `GenerationReading`

Tabela `generation_reading`.

| Campo            | Tipo          | Restrição                     | Observações                          |
| :--------------- | :------------ | :---------------------------- | :----------------------------------- |
| `id`             | `int`         | Chave primária                | Gerada automaticamente               |
| `reading_date`   | `date`        | Indexado                      | Data da leitura                      |
| `energy_kwh`     | `float`       | `>= 0`                        | Energia gerada no dia, em kWh        |
| `notes`          | `str \| None` | Opcional                      | Ex.: `"dia nublado"`                 |
| `solar_plant_id` | `int`         | FK → `solar_plant.id`, indexado | Usina dona da leitura              |

## Notas Conceituais

### 1. Herança `*Base` + `table=True`

As classes `*Base` (`SolarPlantBase` e `GenerationReadingBase`) concentram apenas os campos de negócio e suas regras de validação (`Field(gt=0)`, `ge=-90`, etc.). As classes filhas com `table=True` adicionam a chave primária (`id`) e os relacionamentos. Na camada de `schemas/`, essas mesmas bases serão reutilizadas para validar requisições da API sem duplicar regras.

### 2. Importação Circular e Referência Adiantada (`TYPE_CHECKING`)

Como `SolarPlant` referencia `GenerationReading` e vice-versa, um `import` direto causaria um ciclo infinito. O bloco `if TYPE_CHECKING:` permite que o editor faça o *autocomplete* e a checagem de tipos sem executar o import em tempo de execução. Nesses casos, o relacionamento usa o nome da classe entre aspas (`Optional["SolarPlant"]`), pois o SQLAlchemy ainda não permite a sintaxe `"SolarPlant" | None`.

### 3. Exclusão em Cascata no ORM

A exclusão automática das leituras ao apagar uma usina (`cascade="all, delete-orphan"`) é executada pelo SQLAlchemy/SQLModel **via sessão Python**, já que o SQLite não aplica restrições de chave estrangeira por padrão.

### 4. Registro no `metadata`

Importar o pacote `app.models` (via [`__init__.py`](__init__.py)) carrega ambas as tabelas no `SQLModel.metadata`, passo obrigatório antes de chamar `create_db_and_tables()`.

## Links

- [`solar_plant.py`](solar_plant.py) — Definição de `SolarPlantBase` e `SolarPlant`.
- [`generation_reading.py`](generation_reading.py) — Definição de `GenerationReadingBase` e `GenerationReading`.
- [`db/README.md`](../db/README.md) — Camada que cria as tabelas registradas por estes modelos.