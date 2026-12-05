---
title: tests/
tags:
  - backend
  - tests
  - pytest
aliases:
  - Testes
---

# tests/

Testes automatizados do backend, escritos com **pytest**. Cobrem o banco, os models, os schemas, as rotas e a integração com a Open-Meteo. Não tocam no `solar.db` nem acessam a internet: cada teste roda em um banco em memória próprio, e a API externa é simulada.

## Estrutura

| Arquivo | O que cobre |
| :--- | :--- |
| `conftest.py` | Fixtures compartilhadas: `engine`, `session`, `plant`, `make_reading` e `client` |
| `test_database.py` | Criação das tabelas, `PRAGMA foreign_keys`, caminho do banco e sessão |
| `test_models.py` | Cascata (ORM e banco), chave estrangeira inválida e leitura única por instalação e dia |
| `test_schemas.py` | Limites dos campos e rejeição de `null` nos `Update` |
| `test_routers.py` | CRUDs: 201, 204, 404, 409, 422, filtros, paginação e cascata pela API |
| `test_solar_radiation.py` | Rota da Open-Meteo: conversão de unidades, parâmetros enviados, 404, 422, 502 e 504 |

O `pytest.ini`, na raiz do backend, define `pythonpath = .` (para que `import app` funcione) e `testpaths = tests` (para que o `pytest` procure os testes só aqui).

## Como funciona

### Fixtures

Uma **fixture** prepara o que o teste precisa. O teste a recebe pelo nome do parâmetro, e o pytest resolve as dependências entre elas:

```mermaid
flowchart LR
    E[engine<br/>SQLite em memória] --> S[session<br/>tabelas criadas]
    S --> P[plant<br/>instalação de exemplo]
    P --> R[make_reading<br/>fábrica de leituras]
    S --> C[client<br/>TestClient da API]
    M[mock_open_meteo<br/>Open-Meteo simulada]
```

Um teste que pede `client` e `plant` recebe os dois ligados à **mesma** sessão: a instalação criada pela fixture é visível nas rotas. A `mock_open_meteo` é definida no próprio `test_solar_radiation.py`, porque só esse arquivo a usa.

### Estrutura de um teste

Os testes seguem o padrão **AAA** (*Arrange, Act, Assert*), com uma linha em branco entre as etapas:

```python
def test_read_solar_plant_not_found(client: TestClient) -> None:
    # Arrange: as fixtures já prepararam o banco vazio e o cliente

    response = client.get("/solar-plants/999")                     # Act

    assert response.status_code == status.HTTP_404_NOT_FOUND      # Assert
```

Cada teste verifica **um** comportamento, e o nome descreve qual: `test_<o que>_<em que situação>`.

## Conceitos

### Banco em memória isolado

```python
create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
```

| Parte | Função |
| :--- | :--- |
| `sqlite://` | URL sem arquivo: o banco existe só na memória |
| `StaticPool` | Mantém uma única conexão; um banco em memória deixa de existir quando sua conexão fecha |
| `check_same_thread=False` | O `TestClient` executa as rotas em outra thread |

A fixture `engine` cria um banco novo **a cada teste** e o descarta no final. Nenhum teste enxerga dados de outro, então a ordem de execução não importa.

### `yield` em fixtures

O que vem antes do `yield` prepara; o que vem depois limpa, mesmo se o teste falhar:

```python
@pytest.fixture(name="client")
def client_fixture(session: Session) -> Iterator[TestClient]:
    app.dependency_overrides[get_session] = lambda: session  # preparação
    yield TestClient(app)
    app.dependency_overrides.clear()                          # limpeza
```

É o mesmo princípio do `get_session()` em [db/](../app/db/README.md) e do `lifespan` em [app/](../app/README.md).

### Substituição de dependências

`app.dependency_overrides` troca uma dependência por outra **sem alterar o código da rota**:

| Dependência real | Substituta nos testes |
| :--- | :--- |
| `get_session` → sessão do `solar.db` | Sessão do banco em memória |
| `get_http_client` → cliente que acessa a internet | Cliente com `httpx.MockTransport` |

É por isso que as rotas recebem a sessão e o cliente HTTP por injeção, em vez de criá-los internamente.

### API externa simulada

O `httpx.MockTransport` mantém o cliente HTTP real, mas troca a rede por uma função do próprio teste:

```python
def timeout_handler(request: httpx.Request) -> httpx.Response:
    raise httpx.ReadTimeout("tempo esgotado", request=request)
```

Assim, os testes reproduzem situações difíceis de provocar com a API real (lentidão, queda, JSON inválido) e conferem os parâmetros que o backend enviaria.

### Fábrica de objetos

`make_reading` devolve uma **função**, e não uma leitura pronta. Cada teste cria quantas leituras precisar, alterando só o que importa para ele:

```python
session.add_all([make_reading(), make_reading(reading_date=date(2026, 11, 21))])
```

### Testes parametrizados

`@pytest.mark.parametrize` roda o mesmo teste com várias entradas; cada combinação aparece como um caso separado na saída:

```python
@pytest.mark.parametrize("field", ["name", "power_kwp", "latitude", "longitude"])
def test_solar_plant_update_rejects_null(field: str) -> None:
```

### O `TestClient` não dispara o `lifespan`

Criado sem `with`, o `TestClient(app)` não executa o `lifespan`, então `create_db_and_tables()` não roda e o `solar.db` não é criado durante os testes. As tabelas do banco em memória são criadas pela fixture `session`.

> [!WARNING]
> Se a fixture passar a usar `with TestClient(app) as client:`, o `lifespan` rodará e criará o `solar.db` na raiz do backend.

### Mensagens comparadas por constante

Quando um mesmo código de erro pode ter causas diferentes, o teste confere também o `detail`, comparando com a constante de `app/messages.py`:

```python
assert response.json()["detail"] == messages.READING_PLANT_NOT_FOUND
```

Alterar o texto da mensagem não quebra o teste; trocar a causa do erro, sim.

## Uso

A partir da raiz do backend, com o ambiente virtual ativo:

```bash
pytest -v                                # todos os testes, um por linha
pytest tests/test_routers.py             # um arquivo
pytest -k "solar_radiation"              # testes cujo nome contém o termo
pytest -x                                # para no primeiro erro
pytest --lf                              # roda de novo só os que falharam
```

Ao criar um teste novo:

1. Colocá-lo no arquivo da camada testada; o nome do arquivo e da função devem começar com `test_`.
2. Reutilizar as fixtures de `conftest.py` em vez de criar dados manualmente.
3. Mover uma fixture para `conftest.py` só quando mais de um arquivo precisar dela.

## Links

- [backend/](../README.md)
- [app/](../app/README.md)
- [db/](../app/db/README.md)
- [models/](../app/models/README.md)
- [schemas/](../app/schemas/README.md)
- [routers/](../app/routers/README.md)
- [services/](../app/services/README.md)
- [conftest.py](./conftest.py)
- [test_database.py](./test_database.py)
- [test_models.py](./test_models.py)
- [test_schemas.py](./test_schemas.py)
- [test_routers.py](./test_routers.py)
- [test_solar_radiation.py](./test_solar_radiation.py)
- [Fixtures no pytest](https://docs.pytest.org/en/stable/how-to/fixtures.html)
- [Testes no FastAPI](https://fastapi.tiangolo.com/tutorial/testing/)