---
title: app/
tags:
  - backend
  - app
aliases:
  - Aplicação
  - Pacote app
---

# app/

Pacote com todo o código da API: criação da aplicação FastAPI, acesso ao banco, regras de validação, rotas e integração com a Open-Meteo. Cada subpasta cuida de uma única responsabilidade.

## Estrutura

| Item | Responsabilidade |
| :--- | :--- |
| `main.py` | Cria o app, registra as rotas, configura o CORS e o ciclo de vida |
| `deps.py` | Dependências injetadas nas rotas: sessão do banco e cliente HTTP |
| `messages.py` | Textos exibidos pela API: erros, validações, logs e `/docs` |
| `db/` | Conexão com o SQLite e criação das tabelas |
| `models/` | Tabelas do banco: instalação e leitura de geração |
| `schemas/` | Contrato HTTP: o que o cliente envia e recebe |
| `routers/` | Endpoints: CRUDs e consulta de radiação solar |
| `services/` | Integração com a API externa Open-Meteo |

## Funcionamento

### Inicialização

Ao executar `uvicorn app.main:app`, o servidor importa o `main.py` e segue esta ordem:

```mermaid
flowchart TD
    A[uvicorn importa app.main] --> B[import app.models<br/>registra as tabelas no metadata]
    B --> C[cria o FastAPI e registra<br/>rotas e CORS]
    C --> D[lifespan: startup<br/>create_db_and_tables]
    D --> E[API atende requisições]
    E --> F[lifespan: shutdown<br/>log de encerramento]
```

### Requisição

Exemplo de cadastro de uma leitura, passando por todas as camadas:

```mermaid
sequenceDiagram
    participant C as Cliente
    participant R as routers/
    participant S as schemas/
    participant D as deps.py
    participant M as models/ + db/
    C->>R: POST /generation-readings/
    R->>S: valida o corpo (GenerationReadingCreate)
    S-->>C: 422, se inválido
    R->>D: pede uma sessão (SessionDep)
    R->>M: converte em GenerationReading e grava
    M-->>R: registro com id
    R-->>C: 201 + GenerationReadingRead
```

## Conceitos

### Models e schemas

O **model** descreve como o dado é **guardado**; o **schema** descreve o que o cliente pode **enviar e receber**.

| Classe | Papel | Valida? |
| :--- | :--- | :---: |
| `SolarPlantBase` | Campos e regras compartilhados | Sim |
| `SolarPlant` | Tabela (`table=True`) | Não |
| `SolarPlantCreate` | Corpo do `POST` | Sim |
| `SolarPlantUpdate` | Corpo do `PATCH`, todos os campos opcionais | Sim |
| `SolarPlantRead` | Resposta, inclui o `id` | Sim |

Por isso o `id` aparece na resposta, mas não é aceito na criação: ele não existe no `SolarPlantCreate`.

### Injeção de dependências

Em vez de abrir a sessão do banco dentro de cada rota, a rota **declara** o que precisa e o FastAPI entrega:

```python
def read_solar_plant(plant_id: int, session: SessionDep) -> SolarPlant: ...
```

O FastAPI chama `get_session()`, entrega a sessão e a fecha ao fim da requisição. Nos testes, `app.dependency_overrides` troca a dependência por uma versão com banco em memória, sem alterar o código da rota. O cliente HTTP da Open-Meteo (`HttpClientDep`) segue o mesmo princípio.

### Ciclo de vida com `@asynccontextmanager`

O decorador transforma uma função com `yield` em um gerenciador de contexto. O que vem antes do `yield` roda na inicialização; o que vem depois, no encerramento:

```python
@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    create_db_and_tables()  # startup
    yield                   # API no ar
    logger.info(messages.LOG_SHUTDOWN)  # shutdown
```

### Importação por efeito colateral

`main.py` importa `app.models` sem usá-lo diretamente. É no momento da importação que as classes com `table=True` se registram no `SQLModel.metadata`; sem esse import, `create_db_and_tables()` não criaria nenhuma tabela. O comentário `# noqa: F401` avisa o linter de que o import é intencional.

### CORS

O navegador bloqueia requisições entre **origens** diferentes, e uma origem é a combinação de protocolo, endereço e porta. O frontend (`localhost:5173`) e a API (`localhost:8000`) diferem na porta, então o `CORSMiddleware` precisa liberar a origem do frontend. `localhost` e `127.0.0.1` também são origens distintas; por isso as duas estão em `ALLOWED_ORIGINS`.

### Textos centralizados

Todo texto lido por uma pessoa em tempo de execução fica em `messages.py`: mensagens de erro, de validação, de log e os textos do `/docs`. Docstrings, comentários e configurações (URLs, origens, timeouts) ficam onde são usados. Os testes comparam com as constantes, e não com o texto literal, então alterar uma mensagem não quebra nenhum teste.

## Uso

A partir da raiz do backend, com o ambiente virtual ativo:

```bash
uvicorn app.main:app --reload
```

O `--reload` reinicia o servidor a cada alteração no código (uso durante desenvolvimento).

## Links

- [backend/](../README.md)
- [db/](./db/README.md)
- [models/](./models/README.md)
- [schemas/](./schemas/README.md)
- [routers/](./routers/README.md)
- [services/](./services/README.md)
- [main.py](./main.py)
- [deps.py](./deps.py)
- [messages.py](./messages.py)