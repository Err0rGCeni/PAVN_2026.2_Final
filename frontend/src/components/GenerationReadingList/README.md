---
title: GenerationReadingList
tags:
  - frontend
  - react
  - components
aliases:
  - Lista de leituras
---

# GenerationReadingList

Lista rolável das leituras de geração de **uma** instalação, em ordem crescente de data. É usada dentro do [SolarPlantCard](../SolarPlantCard/SolarPlantCard.tsx) e faz parte do relacionamento 1:N (uma instalação, várias leituras).

![Lista de leituras de uma instalação](../../../../docs/media/GenerationReadingList-print.png)

## Estrutura

| Arquivo | Função |
| :--- | :--- |
| `GenerationReadingList.tsx` | Ordena as leituras e desenha a lista ou o aviso de vazio |
| `GenerationReadingList.module.css` | Lista com altura limitada, sombras de rolagem e itens |
| `index.ts` | Reexporta o componente |

## Props

| Prop | Tipo | Função |
| :--- | :--- | :--- |
| `readings` | `GenerationReading[]` | Leituras de uma única instalação, em qualquer ordem |

## O que cada item mostra

| Elemento | Origem |
| :--- | :--- |
| `#id` | `reading.id` |
| Data | `reading_date`, formatada como `DD/MM/AAAA` |
| Energia | `energy_kwh`, em kWh |
| Observações | `notes`, exibidas apenas se existirem |

## Funcionamento

```mermaid
flowchart TD
    A["SolarPlantCard entrega readings da instalação"] --> B{"readings está vazio?"}
    B -- sim --> C["Exibe: Nenhuma leitura registrada."]
    B -- não --> D["Copia o array e ordena por reading_date"]
    D --> E["Para cada leitura, cria um li com key = id"]
    E --> F["Exibe #id, data formatada e energia"]
    F --> G{"Tem notes?"}
    G -- sim --> H["Exibe as observações"]
    G -- não --> I["Nada é exibido"]
```

## Conceitos

- **Componente de apresentação:** não busca dados nem guarda estado; apenas transforma `readings` em elementos.
- **Retorno antecipado:** com lista vazia, o componente retorna o aviso logo no início, e o restante do código assume que há ao menos um item.
- **Ordenação sem alterar a prop:** `[...readings].sort(...)` ordena uma **cópia**. O `sort` modifica o array original, e alterar props é proibido em React.
- **Datas ISO como texto:** `AAAA-MM-DD` ordena corretamente em ordem alfabética, então `localeCompare` basta e evita o `new Date()`, que sofre com fuso horário.
- **`key={reading.id}`:** identifica cada item de forma estável, permitindo ao React atualizar só o que mudou.
- **`reading.notes && ...`:** `notes` pode ser `null`; o `&&` evita renderizar um parágrafo vazio.
- **Sombras de rolagem em CSS puro:** o fundo combina gradientes com `background-attachment: local` e `scroll`, de modo que as sombras só aparecem quando há conteúdo oculto acima ou abaixo.
- **Rolagem contida:** `overscroll-behavior: contain` impede que a página role junto ao chegar ao fim da lista, e `scrollbar-gutter: stable` evita que o layout "pule" quando a barra surge.
- **Telas estreitas:** abaixo de 424px, a data e a energia ficam empilhadas e a altura máxima diminui.

## Uso

```tsx
<GenerationReadingList
  readings={readings.filter((reading) => reading.solar_plant_id === plant.id)}
/>
```

> [!NOTE]
> O filtro por instalação é responsabilidade de quem usa o componente. A lista não confere se as leituras pertencem à mesma instalação.

## Links

- [components/](../README.md)
- [SolarPlantCard](../SolarPlantCard/SolarPlantCard.tsx)
- [Tipos](../../types/README.md)
- [Utilitários](../../utils/README.md)
- [GenerationReadingList.tsx](./GenerationReadingList.tsx)
- [GenerationReadingList.module.css](./GenerationReadingList.module.css)