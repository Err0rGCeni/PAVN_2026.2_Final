---
title: models/
tags:
  - models
  - sqlmodel
  - sqlite
aliases:
  - Modelos
---

# models/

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

## Observações

- A exclusão em cascata (usina → leituras) é feita pelo ORM ao excluir a usina **pela sessão**. O SQLite não aplica chaves estrangeiras por padrão.
- `SolarPlantBase` e `GenerationReadingBase` concentram os campos e validações para serem reutilizados pela camada da API (etapa seguinte).
- Importar o pacote `app.models` registra as tabelas, necessário antes de `create_db_and_tables()`.

## Links

- [solar_plant.py](solar_plant.py)
- [generation_reading.py](generation_reading.py)
- [Banco de dados (`db/`)](../db/README.md)