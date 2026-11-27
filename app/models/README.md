---
title: app/models/
tags:
  - backend
  - sqlmodel
  - models
aliases:
  - Modelos
  - Tabelas
---

# app/models/

Tabelas do banco, definidas com **SQLModel**: a instalação fotovoltaica (`SolarPlant`) e a leitura diária de geração (`GenerationReading`). Aqui ficam os campos, as regras de validação compartilhadas, o relacionamento 1:N e as restrições do banco.

## Estrutura

| Arquivo | Classes | Tabela |
| :--- | :--- | :--- |
| `solar_plant.py` | `SolarPlantBase`, `SolarPlant` | `solar_plant` |
| `generation_reading.py` | `GenerationReadingBase`, `GenerationReading` | `generation_reading` |
| `__init__.py` | Reexporta as quatro classes | — |

Importar este pacote registra as tabelas no `SQLModel.metadata`; por isso `main.py` faz `import app.models` antes de criá-las ([app/](../README.md)).

## Funcionamento

### Relacionamento 1:N

Uma instalação possui várias leituras; cada leitura pertence a uma única instalação.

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

| Tabela | Regras |
| :--- | :--- |
| `solar_plant` | Nome com 1 a 100 caracteres, potência > 0, latitude entre −90 e 90, longitude entre −180 e 180 |
| `generation_reading` | Energia ≥ 0, notas com até 500 caracteres, **uma leitura por instalação por dia** |

### Hierarquia de classes

Cada entidade tem uma classe `Base`, com os campos e as regras, que é herdada pela tabela e pelos schemas:

```mermaid
classDiagram
    SQLModel <|-- SolarPlantBase
    SolarPlantBase <|-- SolarPlant
    SolarPlantBase <|-- SolarPlantCreate
    SolarPlantBase <|-- SolarPlantRead
    class SolarPlantBase {
        name: str
        power_kwp: float
        latitude: float
        longitude: float
    }
    class SolarPlant {
        <<table>>
        id: int | None
        readings: list[GenerationReading]
    }
    class SolarPlantCreate {
        <<schema>>
    }
    class SolarPlantRead {
        <<schema>>
        id: int
    }
```

`GenerationReading` segue o mesmo desenho. As regras são escritas uma única vez, na `Base`; os schemas estão em [schemas/](../schemas/README.md).

## Conceitos

### Tabelas não validam dados

Com `table=True`, o SQLModel **não** executa as validações do Pydantic ao criar o objeto:

```python
SolarPlant(name="X", power_kwp=-1, latitude=0, longitude=0)  # aceito, sem erro
```

As regras da `Base` só são verificadas em classes que não são tabela, como `SolarPlantCreate`. Por isso, nas rotas, os dados passam primeiro pelo schema e só depois viram tabela, com `model_validate` (veja *Uso*).

### `id: int | None`

O `id` é gerado pelo banco no momento do `commit`. Antes disso, o objeto existe só em memória e seu `id` é `None`. Depois do `commit` e do `refresh`, o campo passa a ter o valor gravado. Nos testes, `assert plant.id is not None` informa ao verificador de tipos que esse momento já passou.

### `__tablename__` explícito

Sem ele, o SQLModel nomeia a tabela com o nome da classe em minúsculas: `solarplant`. Definir `solar_plant` mantém o padrão *snake_case* e deixa a chave estrangeira legível: `foreign_key="solar_plant.id"`. O `# type: ignore[assignment]` silencia um aviso conhecido do mypy, que espera outro tipo para esse atributo.

### `Relationship` e `back_populates`

A chave estrangeira (`solar_plant_id`) é o vínculo no **banco**. O `Relationship` é o vínculo no **Python**: permite navegar entre objetos sem escrever consultas.

```python
plant.readings          # lista de leituras da instalação
reading.solar_plant     # instalação dona da leitura
```

O `back_populates` liga os dois lados: ao adicionar uma leitura em `plant.readings`, o `reading.solar_plant` é atualizado também. As leituras só são buscadas no banco quando `plant.readings` é acessado (carregamento *lazy*), o que exige a sessão ainda aberta.

### Referências entre arquivos e `TYPE_CHECKING`

Cada arquivo precisa citar a classe do outro, mas importá-las mutuamente causaria uma **importação circular**. A solução tem duas partes:

```python
if TYPE_CHECKING:
    from .solar_plant import SolarPlant  # só para o verificador de tipos

solar_plant: Optional["SolarPlant"] = Relationship(...)  # nome entre aspas
```

`TYPE_CHECKING` é `False` em tempo de execução, então o import nunca roda de fato; o nome entre aspas é resolvido depois pelo SQLAlchemy, quando as duas classes já existem.

Usa-se `Optional["SolarPlant"]`, e não `"SolarPlant" | None`, porque o Python avalia a anotação ao criar a classe, e o operador `|` não funciona entre uma `str` e `None` (gera `TypeError`). O `# noqa: UP045` impede o linter de sugerir a troca de volta.

### Exclusão em cascata em duas camadas

| Camada | Configuração | Quando age |
| :--- | :--- | :--- |
| ORM | `cascade_delete=True` no `Relationship` | `session.delete(plant)` |
| Banco | `ondelete="CASCADE"` na chave estrangeira | `DELETE` direto em SQL, fora do ORM |

As duas garantem o mesmo resultado: nenhuma leitura fica sem instalação. A camada do banco depende do `PRAGMA foreign_keys=ON` configurado em [db/](../db/README.md).

### Uma leitura por dia

```python
UniqueConstraint("solar_plant_id", "reading_date", name="uq_reading_plant_date")
```

A restrição é **composta**: a combinação dos dois campos não pode se repetir. Instalações diferentes podem ter leitura na mesma data, e a mesma instalação pode ter leituras em datas diferentes. Uma violação gera `IntegrityError` no `commit`, que a rota converte em **409 Conflict**.

## Uso

Converta o schema já validado em tabela com `model_validate`:

```python
plant = SolarPlant.model_validate(plant_in)  # plant_in: SolarPlantCreate
session.add(plant)
session.commit()
session.refresh(plant)  # recarrega o objeto, agora com o id
```

> [!WARNING]
> Evite `SolarPlant(**dados)` com dados vindos do cliente: como a tabela não valida, valores inválidos chegariam ao banco.

Ao alterar um campo de qualquer model, apague o `solar.db` local; o `create_all` não altera tabelas existentes (veja [db/](../db/README.md)).

## Links

- [app/](../README.md)
- [db/](../db/README.md)
- [schemas/](../schemas/README.md)
- [solar_plant.py](./solar_plant.py)
- [generation_reading.py](./generation_reading.py)
- [__init__.py](./__init__.py)
- [Relacionamentos no SQLModel](https://sqlmodel.tiangolo.com/tutorial/relationship-attributes/)