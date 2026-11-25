---
title: backend/
tags:
  - root
  - backend
aliases:
  - backend
---
# Backend - Python

## Dependências

- `pip install "fastapi[standard]"`
- `pip install sqlmodel`
- 

## Tabelas

Relacionamento 1:N - 1 Instalação está para N leituras.

### Instalação - `SolarPlant`

| Campo          | Tipo    | Observações                             |
| :------------- | :------ | :-------------------------------------- |
| `id`           | `int`   | Chave primária (gerada automaticamente) |
| `name`         | `str`   | Ex.: `"Telhado do bloco C"`             |
| `power_kwp`    | `float` | Potência instalada em kWp               |
| `latitude`     | `float` | Coordenada entre `-90` e `90`           |
| `longitude`    | `float` | Coordenada entre `-180` e `180`         |

### Leitura - `GenerationReading`

| Campo | Tipo | Observações |
| :--- | :--- | :--- |
| `id` | `int` | Chave primária (gerada automaticamente) |
| `date` | `date` | Data da leitura |
| `energy_kwh` | `float` | Energia gerada no dia (não negativa) |
| `notes` | `Optional[str]` | Opcional; ex.: `"dia nublado"` |
| `solar_plant_id` | `int` | Chave estrangeira (`FK -> instalacao.id`) |

## Links

- [solar.db](solar.db)
- [app/](./app/README.md)
- [tests/](./tests/README.md)