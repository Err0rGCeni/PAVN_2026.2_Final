---
title: app/services/
tags:
  - backend
  - services
  - open-meteo
aliases:
  - Serviços
  - Open-Meteo
---

# app/services/

Integrações com APIs externas. Hoje há uma só: a **Open-Meteo**, usada para obter a radiação solar diária no local de cada instalação.

## Por que o backend consulta a API, e não o frontend?

- **Contrato estável.** O frontend recebe um JSON simples, já com unidades convertidas. Se a Open-Meteo mudar, só este pacote muda.
- **Erros padronizados.** Falhas externas viram **502** (resposta inválida ou sem conexão) ou **504** (sem resposta a tempo).
- **Testabilidade.** O cliente HTTP é injetado (`HttpClientDep`), então os testes o trocam por um simulado.

## Fluxo

```mermaid
sequenceDiagram
    participant F as Frontend
    participant B as Backend (FastAPI)
    participant DB as SQLite
    participant OM as Open-Meteo
    F->>B: GET /solar-plants/1/solar-radiation
    B->>DB: busca latitude e longitude da instalação
    B->>OM: GET /v1/forecast?daily=shortwave_radiation_sum,...
    OM-->>B: listas paralelas (time, radiação, insolação)
    B-->>F: dias com kWh/m² e horas de sol
```

## Conceitos

| Conceito | Explicação |
| :--- | :--- |
| Listas paralelas | A Open-Meteo devolve `time[i]`, `radiation[i]` e `sunshine[i]` como listas separadas. O `zip(..., strict=True)` as une por posição e falha se os tamanhos diferirem. |
| Conversão de unidades | Radiação em MJ/m² ÷ 3,6 = kWh/m². Insolação em segundos ÷ 3600 = horas. |
| HSP | Horas de sol pleno: a irradiação diária em kWh/m² equivale às horas sob 1 kW/m², a irradiância de referência dos módulos. |
| Desempenho | Energia esperada ≈ `power_kwp × HSP × PR`, em que PR (Performance Ratio) costuma ficar entre 0,75 e 0,85. Comparar com `energy_kwh` mostra perdas como sujeira ou sombreamento. |
| Timeout | Limite de 10 s (5 s para conectar). Sem ele, uma API lenta prenderia a requisição. |

## Links

- [app/](../README.md)
- [open_meteo.py](open_meteo.py)
- [Rotas](../routers/README.md)
- [Schemas](../schemas/README.md)
- [Documentação da Open-Meteo](https://open-meteo.com/en/docs)