---
title: app/schemas/
tags:
  - backend
  - pydantic
  - schemas
aliases:
  - Schemas
  - Contrato HTTP
---

# app/schemas/

Contrato HTTP da API: o formato do que o cliente **envia** e do que **recebe**. Os schemas validam a entrada antes de ela chegar ao banco e filtram a saída para devolver só os campos públicos. Ficam separados das tabelas, definidas em [models/](../models/README.md).

## Estrutura

| Arquivo | Schema | Uso |
| :--- | :--- | :--- |
| `solar_plant.py` | `SolarPlantCreate` | Corpo do `POST /solar-plants/` |
| | `SolarPlantUpdate` | Corpo do `PATCH /solar-plants/{id}` |
| | `SolarPlantRead` | Respostas; inclui o `id` |
| `generation_reading.py` | `GenerationReadingCreate` | Corpo do `POST /generation-readings/`; exige `solar_plant_id` |
| | `GenerationReadingUpdate` | Corpo do `PATCH /generation-readings/{id}`; não altera a instalação |
| | `GenerationReadingRead` | Respostas; inclui `id` e `solar_plant_id` |
| `solar_radiation.py` | `DailySolarRadiation` | Valores de um dia vindos da Open-Meteo |
| | `SolarRadiationRead` | Resposta de `GET /solar-plants/{id}/solar-radiation` |
| `__init__.py` | — | Reexporta todos os schemas |

## Funcionamento

Caminho de um cadastro, da requisição à resposta:

```mermaid
flowchart LR
    J1[/JSON recebido/] -->|valida| C[SolarPlantCreate]
    C -->|model_validate| T[SolarPlant<br/>tabela]
    T -->|commit| DB[(solar.db)]
    DB -->|refresh| T
    T -->|response_model| R[SolarPlantRead]
    R --> J2[/JSON enviado/]
```

1. O FastAPI converte o JSON em `SolarPlantCreate`. Se alguma regra falhar, responde **422** e a rota nem é executada.
2. A rota converte o schema em tabela e grava.
3. A rota devolve o objeto da tabela; o `response_model` o converte em `SolarPlantRead`, que define os campos da resposta.

## Conceitos

### Por que separar schemas de models

O que o cliente pode enviar não é igual ao que o banco guarda:

| Campo | Tabela | `Create` | `Read` |
| :--- | :---: | :---: | :---: |
| `id` | Gerado pelo banco | Não aceito | Devolvido |
| `name`, `power_kwp`, ... | Sim | Obrigatórios | Devolvidos |
| `readings` (relacionamento) | Sim | Não aceito | Não devolvido |

Sem essa separação, o cliente poderia escolher o próprio `id`, e a resposta tentaria serializar o relacionamento inteiro.

### Herança das regras

`Create` e `Read` herdam da classe `Base` definida em `models/`, então as regras (`gt=0`, `max_length=500` etc.) ficam escritas uma única vez. Os schemas `Update` são a exceção: precisam dos mesmos campos, mas **opcionais**, e por isso herdam de `SQLModel` e repetem as regras.

> [!WARNING]
> Ao mudar uma regra na `Base`, altere também o `Update` correspondente.

### Atualização parcial: omitido não é o mesmo que `null`

No `PATCH`, cada campo pode chegar em três situações, e o schema trata cada uma de forma diferente:

| O cliente envia | Exemplo | Resultado |
| :--- | :--- | :--- |
| Campo omitido | `{}` | Mantém o valor atual |
| Campo com valor | `{"name": "Bloco D"}` | Altera, se o valor for válido |
| Campo com `null` | `{"name": null}` | **422**, exceto em `notes`, que é limpo |

A distinção entre omitido e `null` vem de `model_dump(exclude_unset=True)`, que devolve apenas os campos **enviados**:

```python
SolarPlantUpdate.model_validate({"name": "Bloco D"}).model_dump(exclude_unset=True)
# {"name": "Bloco D"}  ->  power_kwp, latitude e longitude não são tocados
```

### Rejeição de `null` com `field_validator`

Os campos do `Update` são `X | None` para poderem ser omitidos, mas isso também faria o `null` explícito passar pela validação de tipo. Sem tratamento, o `null` chegaria à coluna `NOT NULL` do banco e geraria **500**. O validador intercepta antes:

```python
@field_validator("name", "power_kwp", "latitude", "longitude")
@classmethod
def reject_null(cls, value: object) -> object:
    if value is None:
        raise ValueError(messages.VALIDATION_NOT_NULL)
    return value
```

O Pydantic não valida valores padrão, então o validador só roda quando o campo é **enviado**. Por isso omitir o campo continua permitido. `notes` fica fora da lista, porque é opcional também no banco.

### Schemas sem tabela

`DailySolarRadiation` e `SolarRadiationRead` não têm `Base` nem tabela: descrevem dados que vêm da Open-Meteo e não são gravados. O campo se chama `day`, e não `date`, porque um campo com o mesmo nome do tipo (`date: date`) confunde o Pydantic. A conversão da resposta externa para esses schemas fica em [services/](../services/README.md).

## Uso

Aplicar uma atualização parcial na rota:

```python
plant = get_plant_or_404(session, plant_id)
plant.sqlmodel_update(plant_in.model_dump(exclude_unset=True))
session.add(plant)
session.commit()
```

Formato da resposta **422** quando uma regra falha, por exemplo em `PATCH` com `{"name": null}`:

```json
{
  "detail": [
    {
      "type": "value_error",
      "loc": ["body", "name"],
      "msg": "Value error, este campo não pode ser nulo",
      "input": null
    }
  ]
}
```

O `loc` indica onde está o erro (`body` = corpo da requisição; `name` = campo). O frontend pode usá-lo para destacar o campo inválido no formulário.

## Links

- [app/](../README.md)
- [models/](../models/README.md)
- [routers/](../routers/README.md)
- [services/](../services/README.md)
- [solar_plant.py](./solar_plant.py)
- [generation_reading.py](./generation_reading.py)
- [solar_radiation.py](./solar_radiation.py)
- [__init__.py](./__init__.py)
- [Validadores no Pydantic](https://docs.pydantic.dev/latest/concepts/validators/)