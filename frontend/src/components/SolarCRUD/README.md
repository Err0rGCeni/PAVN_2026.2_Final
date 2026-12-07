---
title: SolarCRUD
tags:
  - frontend
  - react
  - components
aliases:
  - Painel CRUD
---

# SolarCRUD

Painel que reúne as quatro operações (criar, consultar, atualizar e excluir) para **instalações** e **leituras**. Duas linhas de abas escolhem a entidade e a operação, e o painel exibe o formulário correspondente.

![Painel CRUD para Instalações](../../../../docs/media/Plants_CRUD.png)

![Painel CRUD para Leituras](../../../../docs/media/Readings_CRUD.png)

## Estrutura

| Arquivo | Função |
| :--- | :--- |
| `SolarCRUD.tsx` | Abas de entidade e de operação; escolhe o formulário |
| `SolarCreate.tsx` | Cria uma instalação ou uma leitura |
| `SolarRead.tsx` | Consulta um registro pelo ID, direto na API |
| `SolarUpdate.tsx` | Busca pelo ID, preenche o formulário e envia as alterações |
| `SolarDelete.tsx` | Exclui pelo ID, após confirmação |
| `PlantFields.tsx`, `ReadingFields.tsx` | Campos compartilhados por criar e atualizar |
| `validation.ts` | Validação imediata, com as regras do backend |
| `converters.ts` | Converte texto do formulário em tipos da API e o inverso |
| `hints.ts` | Escolhe a cor da mensagem de ajuda de cada campo |
| `SolarCRUD.module.css` | Estilos do painel e dos formulários |

## Props

O painel não busca nem altera dados: recebe as listas e as ações prontas de `useSolarData`, via [Home](../../pages/README.md).

| Prop | Função |
| :--- | :--- |
| `plants`, `readings` | Dados carregados da API |
| `onCreatePlant`, `onUpdatePlant`, `onDeletePlant` | Ações sobre instalações |
| `onCreateReading`, `onUpdateReading`, `onDeleteReading` | Ações sobre leituras |

Todas as ações resolvem `true` em caso de sucesso e nunca lançam exceção.

## Funcionamento

```mermaid
flowchart TD
    A["Home chama useSolarData"] --> B["SolarCRUD recebe dados e ações"]
    B --> C["Abas: entidade e operação"]
    C --> D{"Operação"}
    D -- Criar --> E["SolarCreate"]
    D -- Consultar --> F["SolarRead"]
    D -- Atualizar --> G["SolarUpdate"]
    D -- Deletar --> H["SolarDelete"]
    E --> I["PlantFields ou ReadingFields"]
    G --> I
    I --> J["validation.ts valida a cada tecla"]
    J --> K["Botão habilitado só se válido"]
    K --> L["converters.ts monta o payload"]
    L --> M["onCreate / onUpdate / onDelete"]
    M --> N["Hook chama a API e recarrega as listas"]
```

## Conceitos

- **Componentes controlados:** o valor de cada campo vive no estado do React, e a validação é recalculada a cada alteração.
- **`key` para zerar o estado:** o painel usa `key={operação-entidade}`. Ao mudar de aba, o React recria o formulário e nada digitado antes vaza para o próximo.
- **Validação em duas camadas:** `validation.ts` dá retorno imediato (e checa duplicidade de leitura por instalação e dia), mas o backend continua sendo a autoridade.
- **Formulário só é limpo em caso de sucesso:** as ações devolvem `true` ou `false`, e o formulário usa isso para decidir se zera os campos.
- **Atualizar leitura não troca a instalação:** o campo fica travado (`isPlantLocked`), pois a API não permite essa alteração.
- **Exclusão com confirmação:** `window.confirm` avisa que apagar uma instalação remove também as leituras (cascata).
- **Consulta direta:** `SolarRead` é o único que chama a API por conta própria, sem passar pelo hook.
- **Textos em `MESSAGES`:** rótulos, dicas e botões vêm de `constants/messages.ts`, com alguns ainda escritos no código.

## Uso

```tsx
<SolarCRUD
  plants={plants}
  readings={readings}
  onCreatePlant={data.createPlant}
  onUpdatePlant={data.updatePlant}
  onDeletePlant={data.deletePlant}
  onCreateReading={data.createReading}
  onUpdateReading={data.updateReading}
  onDeleteReading={data.deleteReading}
/>
```

## Links

- [components/](../README.md)
- [Home](../../pages/README.md)
- [Hooks](../../hooks/README.md)
- [Serviços](../../services/README.md)
- [Tipos](../../types/README.md)
- [Constantes](../../constants/README.md)
- [SolarCRUD.tsx](./SolarCRUD.tsx)
- [validation.ts](./validation.ts)