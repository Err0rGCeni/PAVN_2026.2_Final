---
title: src/
tags:
  - frontend
  - source
aliases:
  - Código-fonte
---

# src/

Código da aplicação. O `main.tsx` monta o `App.tsx`, que cuida do tema e da navegação entre **Início**, **Análise** e **Sobre**.

| Arquivo | Função |
| :--- | :--- |
| `main.tsx` | Ponto de entrada do React |
| `App.tsx` | Cabeçalho, menu e página atual |
| `env.d.ts` | Tipos das variáveis de ambiente |
| `plotly.d.ts` | Tipos do `plotly.js-dist` (somente o que é usado) |

## Fluxo de dados

```mermaid
flowchart TD
    App --> Home
    App --> Analysis
    App --> About
    Home --> SolarCRUD
    Home --> SolarPlantCard
    SolarPlantCard --> GenerationReadingList
    Analysis --> PlantMap
    Analysis --> GenerationChart
    Analysis --> SolarRadiationPanel
    PlantMap --> PlotlyChart
    GenerationChart --> PlotlyChart
```

**Fluxo unidirecional:** os dados descem por *props* e as alterações sobem por funções (como `onCreatePlant`).

## Comentários

- **[TSDoc](https://tsdoc.org/):** blocos `/** */`, exibidos pelo editor ao passar o mouse.
- **CSSDoc:** convenção semelhante no CSS, com `@file` e `@section`.

## Links

- [frontend/](../README.md)
- [Componentes](./components/README.md)
- [Páginas](./pages/README.md)
- [Hooks](./hooks/README.md)
- [Serviços](./services/README.md)
- [Tipos](./types/README.md)
- [Utilitários](./utils/README.md)
- [Estilos](./styles/README.md)
- [Constantes](./constants/README.md)
- [Recursos](./assets/README.md)
