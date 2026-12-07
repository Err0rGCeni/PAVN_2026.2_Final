---
title: SolarRadiationPanel
tags:
  - frontend
  - react
  - components
aliases:
  - Tabela de radiação
---

# SolarRadiationPanel

Tabela diária que cruza a **radiação solar** (vinda da Open-Meteo) com a **geração registrada** de uma instalação. É um componente de apresentação: não faz consultas, apenas recebe os dados já carregados pela página [Analysis](../../pages/README.md).

![Tabela de radiação solar, horas de sol e geração por dia](../../../../docs/media/SolarRadiationPanel-print.png)

## Estrutura

| Arquivo | Função |
| :--- | :--- |
| `SolarRadiationPanel.tsx` | Monta a tabela e cruza os dados pela data |
| `SolarRadiationPanel.module.css` | Painel, tabela com rolagem e nota de rodapé |
| `index.ts` | Reexporta o componente |

## Props

| Prop | Tipo | Função |
| :--- | :--- | :--- |
| `days` | `DailySolarRadiation[]` | Dias devolvidos pela consulta de radiação (definem as linhas) |
| `readings` | `GenerationReading[]` | Somente as leituras da instalação consultada |

## Colunas

| Coluna | Origem | Unidade |
| :--- | :--- | :---: |
| Data | `day` da Open-Meteo | `DD/MM/AAAA` |
| Radiação | `radiation_kwh_m2` | kWh/m² |
| Sol | `sunshine_hours` | h |
| Geração | `energy_kwh` da leitura do mesmo dia | kWh |

## Funcionamento

```mermaid
flowchart TD
    A["Analysis escolhe instalação e período"] --> B["useSolarRadiation consulta o backend"]
    B --> C["Backend consulta a Open-Meteo e converte unidades"]
    C --> D["days: radiação e horas de sol por dia"]
    A --> E["readings filtradas pela instalação"]
    D --> F["SolarRadiationPanel"]
    E --> F
    F --> G["Map data → energy_kwh"]
    G --> H["Para cada dia da radiação, busca a geração da mesma data"]
    H --> I{"Há valor?"}
    I -- sim --> J["Exibe o número, inclusive 0"]
    I -- não --> K["Exibe o traço —"]
```

## Conceitos

- **Componente de apresentação:** não busca dados nem guarda estado. A página faz uma única consulta e entrega o resultado a este painel e ao gráfico.
- **Cruzamento por data:** as leituras viram um `Map` (`data → energia`) e cada linha da tabela consulta esse mapa. É mais direto do que procurar na lista a cada linha.
- **Linhas vêm da radiação, não das leituras:** um dia com radiação e sem leitura aparece com traço na coluna de geração; uma leitura fora do período consultado não aparece.
- **`??` em vez de `||`:** `value ?? "—"` preserva o `0`. Com `||`, uma geração de 0 kWh seria exibida como traço.
- **Valores `null`:** a Open-Meteo devolve `null` em dias sem dado; o traço diferencia "sem dado" de "zero".
- **Acessibilidade:** a tabela usa `scope="col"` nos cabeçalhos e `scope="row"` na data de cada linha, e o painel tem `aria-label`.
- **Rolagem:** o `.tableWrapper` limita a altura (320px) e rola quando o período é longo (até 93 linhas).
- **Hoje é previsão:** a consulta inclui o dia atual, cujo valor é uma estimativa, o que a nota de rodapé informa.

## Uso

```tsx
<SolarRadiationPanel
  days={radiationQuery.radiation.days}
  readings={plantReadings}
/>
```

## Links

- [components/](../README.md)
- [Analysis](../../pages/README.md)
- [useSolarRadiation](../../hooks/README.md)
- [GenerationChart](../GenerationChart/GenerationChart.tsx)
- [services/](../../services/README.md)
- [SolarRadiationPanel.tsx](./SolarRadiationPanel.tsx)
- [SolarRadiationPanel.module.css](./SolarRadiationPanel.module.css)
- [Radiação no backend](../../../../backend/app/services/README.md)