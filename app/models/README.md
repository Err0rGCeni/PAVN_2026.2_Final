---
title: app/models/
tags:
  - backend
  - sqlmodel
  - models
aliases:
  - Modelos
---

# app/models/

Tabelas do banco, definidas com **SQLModel**. Cada entidade tem uma classe `Base` (campos e validações compartilhados) e uma classe de tabela (`table=True`).

## Diagrama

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

## Tabelas

| Tabela | Campos | Regras |
| :--- | :--- | :--- |
| `solar_plant` | `name`, `power_kwp`, `latitude`, `longitude` | Nome com 1 a 100 caracteres, potência > 0, coordenadas válidas |
| `generation_reading` | `reading_date`, `energy_kwh`, `notes`, `solar_plant_id` | Energia ≥ 0, notas até 500 caracteres, **uma leitura por usina por dia** |

## Notas

1. **Tabelas não validam dados.** Com `table=True`, o SQLModel não executa as validações do Pydantic: `SolarPlant(power_kwp=-1)` é aceito. Nas rotas, valide com o schema e converta com `SolarPlant.model_validate(plant_in)`, nunca com `SolarPlant(**dados)`.
2. **`Optional["SolarPlant"]`.** A anotação é avaliada em tempo de execução, e `"SolarPlant" | None` gera `TypeError` no Python (não é o SQLAlchemy que rejeita). Por isso o relacionamento usa `Optional`.
3. **Exclusão em cascata em duas camadas.** O ORM remove as leituras (`cascade_delete=True`), e o banco também (`ondelete="CASCADE"`), o que depende do `PRAGMA foreign_keys=ON` em `db/`.
4. **Leitura única por dia.** A restrição `uq_reading_plant_date` impede duas leituras da mesma usina na mesma data. A violação gera `IntegrityError`, que a rota deve converter em **409 Conflict**.

## Links

- [models/generation_reading.py](generation_reading.py)
- [models/solar_plant.py](solar_plant.py)