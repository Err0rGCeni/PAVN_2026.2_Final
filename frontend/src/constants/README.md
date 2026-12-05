---
title: constants/
tags:
  - frontend
  - constants
aliases:
  - Constantes
---

# constants/

Valores fixos compartilhados. Em `messages.ts`, o objeto `MESSAGES` reúne textos da interface, agrupados por contexto.

```ts
MESSAGES.radiation.title;           // texto fixo
MESSAGES.radiation.periodOption(7); // texto com parâmetro
```

> [!NOTE]
> A centralização é parcial: alguns componentes ainda têm textos escritos diretamente no código.

**`as const`:** torna o objeto somente leitura para o TypeScript e preserva o valor literal de cada texto.

## Links

- [Componentes](../components/README.md)
- [Hooks](../hooks/README.md)
- [Serviços](../services/README.md)
- [Voltar para src/](../README.md)
