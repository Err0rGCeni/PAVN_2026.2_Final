---
title: styles/
tags:
  - frontend
  - css
aliases:
  - Estilos
---

# styles/

Estilos globais, em `global.css`. Os de cada componente ficam em arquivos `*.module.css`.

| Seção | Função |
| :--- | :--- |
| Tema claro e escuro | Variáveis de cor (`--bg`, `--surface`, `--text`...) |
| Base | Fonte, fundo e centralização do `body` |
| Raiz | Faz o `#root` ocupar a largura disponível |

## Conceitos

- **Variáveis CSS:** o valor é definido uma vez e lido com `var(--text)`. O atributo `data-theme="dark"` no `<html>` troca as cores.
- **Flexbox e largura:** com `align-items: center` no `body`, um filho sem largura definida encolhe até o conteúdo. Por isso o `#root` usa `width: 100%`.
- **Telas estreitas:** os módulos usam `@media` para se adaptar.

## Links

- [Componentes](../components/README.md)
- [Hooks](../hooks/README.md)
- [Voltar para src/](../README.md)
