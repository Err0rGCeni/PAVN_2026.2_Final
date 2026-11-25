---
title: app/schemas/
tags:
  - backend
  - pydantic
  - schemas
aliases:
  - Schemas
---

# app/schemas/

Contrato HTTP da API: o que o cliente envia e o que recebe. Fica separado das tabelas em `app/models/`.

## Schemas por entidade

| Schema | Uso | Observação |
| :--- | :--- | :--- |
| `SolarPlantCreate` | `POST /solar-plants` | Herda as validações de `SolarPlantBase` |
| `SolarPlantUpdate` | `PATCH /solar-plants/{id}` | Campos opcionais, mas nenhum aceita `null` |
| `SolarPlantRead` | Respostas | Inclui `id` |
| `GenerationReadingCreate` | `POST /generation-readings` | Exige `solar_plant_id` no corpo |
| `GenerationReadingUpdate` | `PATCH /generation-readings/{id}` | Não altera a usina; só `notes` aceita `null` |
| `GenerationReadingRead` | Respostas | Inclui `id` e `solar_plant_id` |

## Notas

- **Onde ficam as validações.** `Create` e `Read` herdam as regras das classes `Base`, então elas ficam em um único lugar. Os schemas `Update` precisam repeti-las com campos opcionais. Ao mudar uma regra, alterar ambos.
- **`null` explícito.** Um validador rejeita `null` nos campos obrigatórios dos `Update` e devolve **422**, em vez de deixar o erro chegar ao banco como 500.
- **Atualização parcial.** Aplicar só o que foi enviado:

```python
data = plant_in.model_dump(exclude_unset=True)
plant.sqlmodel_update(data)
```

## Links

- [schemas/generation_reading.py](generation_reading.py)
- [schemas/solar_plant.py](solar_plant.py)
- [app/models](../models/README.md)
