---
title: components/
tags:
  - frontend
  - react
  - components
aliases:
  - Componentes
---

# components/

Peças reutilizáveis da interface, uma pasta por componente.

| Componente | Função |
| :--- | :--- |
| `ApiStatus` | Indica se a API está no ar |
| `ToggleSwitch` | Alterna o tema |
| `SolarCRUD` | Formulários de criar, consultar, atualizar e excluir |
| `SolarPlantCard` | Instalação e suas leituras |
| `GenerationReadingList` | Leituras ordenadas por data |
| `PlotlyChart` | Base que liga o Plotly ao React |
| `GenerationChart` | Linhas de geração (kWh) e radiação (kWh/m²) |
| `PlantMap` | Localização da instalação no OpenStreetMap |
| `SolarRadiationPanel` | Tabela diária de radiação, horas de sol e geração |

## Dentro de `SolarCRUD`

| Arquivo | Função |
| :--- | :--- |
| `SolarCRUD.tsx` | Abas de entidade e de operação |
| `SolarCreate.tsx`, `SolarRead.tsx`, `SolarUpdate.tsx`, `SolarDelete.tsx` | Uma operação cada |
| `PlantFields.tsx`, `ReadingFields.tsx` | Campos usados em criar e atualizar |
| `validation.ts` | Validação imediata, com as regras do backend |
| `converters.ts` | Texto do formulário ↔ tipos da API |
| `hints.ts` | Cor das mensagens de ajuda |

## Conceitos

- **Componente controlado:** o valor do campo vive no estado do React.
- **`key`:** quando muda, o React recria o componente e zera o estado.
- **Biblioteca que manipula o DOM:** o `PlotlyChart` usa `useRef` para entregar um `div` ao Plotly e `useEffect` para desenhar e liberar o gráfico.
- **Dois eixos Y:** unidades diferentes (kWh e kWh/m²) têm escalas próprias.
- **CSS Modules:** as classes de `*.module.css` são locais.
- **`index.ts`:** reexporta o componente e encurta os imports.

## Links

- [Tipos](../types/README.md)
- [Hooks](../hooks/README.md)
- [Serviços](../services/README.md)
- [Utilitários](../utils/README.md)
- [Constantes](../constants/README.md)
- [Recursos](../assets/README.md)
- [Voltar para src/](../README.md)
