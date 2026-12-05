---
title: services/
tags:
  - frontend
  - api
  - services
aliases:
  - Serviços
---

# services/

Comunicação com o backend, separada dos componentes.

| Arquivo | Função |
| :--- | :--- |
| `api.ts` | URL base (`VITE_API_URL`) |
| `health.ts` | `GET /`, com limite de 3 s |
| `http.ts` | `fetch`, erros (`ApiError`), limite de 10 s e paginação |
| `solarPlants.ts` | CRUD de `/solar-plants` |
| `generationReadings.ts` | CRUD de `/generation-readings` |
| `solarRadiation.ts` | `GET /solar-plants/{id}/solar-radiation`, com limite de 15 s |

## Conceitos

- **REST:** `GET` lê, `POST` cria, `PATCH` altera parte e `DELETE` exclui.
- **`fetch`** não lança erro em respostas 4xx/5xx; por isso `http.ts` verifica `response.ok`.
- **204:** resposta sem corpo, usada na exclusão.
- **Limites de tempo:** o da radiação é maior que o do backend com a Open-Meteo, para que o erro 504 chegue à tela.
- **CORS:** o backend libera apenas a porta 5173 (`localhost` e `127.0.0.1`).

## Links

- [Tipos](../types/README.md)
- [Hooks](../hooks/README.md)
- [Constantes](../constants/README.md)
- [Voltar para src/](../README.md)
