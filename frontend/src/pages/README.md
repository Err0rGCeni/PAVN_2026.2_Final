---
title: pages/
tags:
  - frontend
  - react
  - pages
aliases:
  - Páginas
---

# pages/

Telas completas, montadas com os componentes.

| Página | Conteúdo |
| :--- | :--- |
| `Home` | Painel CRUD e cartões das instalações com suas leituras |
| `Analysis` | Filtros de instalação e período, mapa, gráfico e tabela |
| `About` | Descrição do projeto |

## Recurso adicional: radiação solar

```mermaid
sequenceDiagram
    participant P as Analysis
    participant B as Backend
    participant O as Open-Meteo
    P->>B: GET /solar-plants/{id}/solar-radiation
    B->>O: consulta pelas coordenadas
    O-->>B: radiação e insolação por dia
    B-->>P: valores em kWh/m² e horas
```

A `Analysis` faz uma única consulta e entrega o resultado ao gráfico e à tabela, que cruzam radiação e geração pela data.

## Navegação

É feita por estado no `App.tsx`, sem biblioteca de rotas (o enunciado não exige várias rotas). Por isso a URL não muda, e recarregar volta ao Início.

## Links

- [Componentes](../components/README.md)
- [Hooks](../hooks/README.md)
- [Voltar para src/](../README.md)
