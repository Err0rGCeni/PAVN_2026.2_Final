---
title: utils/
tags:
  - frontend
  - utils
aliases:
  - Utilitários
---

# utils/

Funções auxiliares. Em `format.ts`, `formatDate("2026-12-01")` retorna `"01/12/2026"`.

## Conceitos

- **Função pura:** a mesma entrada produz a mesma saída, sem alterar nada fora dela.
- **Datas e fuso:** `new Date("2026-12-01")` é lida como UTC e, no Brasil, apareceria como o dia anterior. Por isso `formatDate` apenas separa o texto.
- **Números:** são exibidos com ponto decimal, como chegam da API.

## Links

- [Componentes](../components/README.md)
- [Voltar para src/](../README.md)
