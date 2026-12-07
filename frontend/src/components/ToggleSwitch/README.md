---
title: ToggleSwitch
tags:
  - frontend
  - react
  - components
aliases:
  - Interruptor de tema
---

# ToggleSwitch

Interruptor liga/desliga acessível, usado no cabeçalho para alternar entre tema **claro** e **escuro**. O componente é genérico: não conhece o conceito de tema, apenas desenha o interruptor e avisa quando o usuário o aciona.

![ToggleSwitch alternando entre tema claro e escuro](../../../../docs/media/SwitchRecord.gif)

## Estrutura

| Arquivo | Função |
| :--- | :--- |
| `ToggleSwitch.tsx` | Componente controlado |
| `ToggleSwitch.module.css` | Visual do trilho, do botão e dos ícones |
| `index.ts` | Reexporta o componente e o tipo `ToggleSwitchProps` |

## Props

| Prop | Tipo | Função |
| :--- | :--- | :--- |
| `label` | `string` | Texto exibido abaixo do interruptor |
| `checked` | `boolean` | Estado atual, definido pelo pai |
| `onChange` | `(checked: boolean) => void` | Chamado com o novo estado quando o usuário alterna |

## Funcionamento

```mermaid
flowchart TD
    A["Usuário clica ou usa Tab + Espaço"] --> B["Checkbox nativo alterna"]
    B --> C["CSS :checked move o botão e troca o ícone"]
    B --> D["ToggleSwitch chama onChange(checked)"]
    D --> E["App executa setTheme"]
    E --> F["React re-renderiza o App"]
    F --> G["ToggleSwitch recebe novas props: checked e label"]
    F --> H["useEffect de useTheme"]
    H --> I["html recebe data-theme e o localStorage é atualizado"]
    I --> J["Variáveis CSS trocam as cores do app"]
```

## Conceitos

- **Componente controlado:** não há estado interno. O valor vem de `checked` e a mudança sobe por `onChange`.
- **Checkbox escondido:** o `<input type="checkbox" role="switch">` fica invisível, mas presente no DOM, o que mantém o suporte a teclado e a leitores de tela.
- **`<label>` envolvente:** clicar em qualquer parte (trilho ou texto) aciona o checkbox. O trilho é decorativo e usa `aria-hidden`.
- **Visual por CSS:** o combinador `+` com `:checked` desliza o botão e troca o ícone (SVG como `mask`), sem JavaScript. Por isso o `.track` deve vir logo depois do `input` no JSX.

## Uso

```tsx
const { theme, setTheme } = useTheme();

<ToggleSwitch
  label={theme === "dark" ? "Tema escuro" : "Tema claro"}
  checked={theme === "dark"}
  onChange={(checked) => setTheme(checked ? "dark" : "light")}
/>
```

## Links

- [components/](../README.md)
- [useTheme](../../hooks/README.md)
- [ToggleSwitch.tsx](./ToggleSwitch.tsx)
- [ToggleSwitch.module.css](./ToggleSwitch.module.css)
- [Ícones](../../assets/README.md)