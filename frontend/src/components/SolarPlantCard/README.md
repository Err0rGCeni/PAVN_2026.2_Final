---
title: SolarPlantCard
tags:
  - frontend
  - react
  - components
aliases:
  - Cartão da instalação
---

# SolarPlantCard

Cartão que exibe os dados de **uma** instalação fotovoltaica e a lista das suas leituras de geração. É a peça visual do relacionamento 1:N: um cartão por instalação, cada um com suas leituras.

![Cartão de uma instalação com a lista de leituras](../../../../docs/media/SolarPlantCard-print.png)

## Estrutura

| Arquivo | Função |
| :--- | :--- |
| `SolarPlantCard.tsx` | Monta o cabeçalho da instalação e a seção de leituras |
| `SolarPlantCard.module.css` | Cartão, cabeçalho, selo de potência e ajustes para telas estreitas |
| `index.ts` | Reexporta o componente |

## Props

| Prop | Tipo | Função |
| :--- | :--- | :--- |
| `plant` | `SolarPlant` | Instalação exibida |
| `readings` | `GenerationReading[]` | Somente as leituras desta instalação |

## O que o cartão mostra

| Elemento | Origem |
| :--- | :--- |
| Título | `plant.name` |
| Linha de coordenadas | `plant.id`, `latitude` e `longitude` |
| Selo | `plant.power_kwp`, em kWp |
| Contador | `readings.length` no subtítulo "Leituras de Geração (n)" |
| Lista | [GenerationReadingList](../GenerationReadingList/GenerationReadingList.tsx) |

## Funcionamento

```mermaid
flowchart TD
    A["Home chama useSolarData"] --> B["plants e readings da API"]
    B --> C["Para cada plant, filtra readings por solar_plant_id"]
    C --> D["SolarPlantCard plant + readings"]
    D --> E["Cabeçalho: nome, coordenadas e potência"]
    D --> F["Subtítulo com a contagem de leituras"]
    D --> G["GenerationReadingList readings"]
    G --> H{"Há leituras?"}
    H -- sim --> I["Lista ordenada por data"]
    H -- não --> J["Aviso de lista vazia"]
```

## Conceitos

- **Componente de apresentação:** não busca dados nem guarda estado. Recebe `plant` e `readings` prontos e só os organiza na tela.
- **Composição:** o cartão não desenha as leituras; delega isso à `GenerationReadingList`. Cada componente cuida de uma responsabilidade.
- **Relacionamento 1:N na interface:** o filtro `readings.filter(r => r.solar_plant_id === plant.id)` é feito pela página [Home](../../pages/README.md), e o cartão confia que já chegou filtrado.
- **Semântica HTML:** `<article>` para o cartão (conteúdo independente), `<header>` para o topo, `<section>` para as leituras e títulos `h3`/`h4` que respeitam a hierarquia da página.
- **`key` no pai:** a `Home` usa `key={plant.id}` ao listar os cartões, o que permite ao React atualizar apenas o cartão alterado.
- **`min-width: 0` e `overflow-wrap: anywhere`:** deixam o cartão encolher dentro da grade e quebram nomes muito longos, sem estourar o layout.
- **Grade responsiva:** a `Home` usa `repeat(auto-fit, minmax(320px, 1fr))`, então os cartões se reorganizam conforme a largura disponível. Abaixo de 424px, o cabeçalho empilha nome e selo.

## Uso

```tsx
{plants.map((plant) => (
  <SolarPlantCard
    key={plant.id}
    plant={plant}
    readings={readings.filter((reading) => reading.solar_plant_id === plant.id)}
  />
))}
```

> [!NOTE]
> Os textos "ID", "Lat", "Lon" e "Leituras de Geração" estão escritos direto no `.tsx`, embora `MESSAGES.plantCard` já tenha versões em `messages.ts`. É a centralização parcial que o [constants/](../../constants/README.md) admite.

## Links

- [components/](../README.md)
- [GenerationReadingList](../GenerationReadingList/GenerationReadingList.tsx)
- [Home](../../pages/README.md)
- [Tipos](../../types/README.md)
- [SolarPlantCard.tsx](./SolarPlantCard.tsx)
- [SolarPlantCard.module.css](./SolarPlantCard.module.css)