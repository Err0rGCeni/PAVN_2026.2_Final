---
title: ApiStatus
tags:
  - frontend
  - react
  - components
aliases:
  - Indicador da API
---

# ApiStatus

Indicador de conexão com o backend, exibido no canto direito do cabeçalho: um ponto colorido com um texto abaixo. Mostra se a API está no ar, fora do ar ou ainda sendo verificada.

![Indicador de conexão com a API nos três estados](../../../../docs/media/ApiStatus-print.png)

## Estrutura

| Arquivo | Função |
| :--- | :--- |
| `ApiStatus.tsx` | Lê o estado do hook e desenha o ponto e o texto |
| `ApiStatus.module.css` | Ponto colorido, ícone por máscara e cores por estado |
| `index.ts` | Reexporta o componente |

O componente não recebe props: toda a lógica está no hook [`useApiHealth`](../../hooks/useApiHealth.ts).

## Estados

| Estado | Cor | Texto | Significado |
| :--- | :---: | :--- | :--- |
| `checking` | Amarelo | Verificando API... | Primeira verificação em andamento |
| `online` | Verde | API online | `GET /` respondeu com sucesso |
| `offline` | Vermelho | API offline | Falha de rede, tempo esgotado (3 s) ou erro HTTP |

## Funcionamento

```mermaid
flowchart TD
    A["ApiStatus monta"] --> B["useApiHealth: status = checking"]
    B --> C["checkApiHealth: GET / com limite de 3 s"]
    C --> D{"response.ok?"}
    D -- sim --> E["status = online"]
    D -- não ou erro --> F["status = offline"]
    E --> G["Aguarda 20 s"]
    F --> G
    G --> C
    B --> H["data-status no ponto"]
    E --> H
    F --> H
    H --> I["CSS escolhe a cor"]
    H --> J["MESSAGES.apiStatus escolhe o texto"]
    A -. "desmonta" .-> K["clearInterval e cancelled = true"]
```

## Conceitos

- **Lógica no hook, visual no componente:** `useApiHealth` faz a verificação periódica; `ApiStatus` apenas traduz o estado em cor e texto.
- **Cor por atributo:** o componente grava `data-status` no ponto, e o CSS usa seletores como `.dot[data-status="online"]`. O React não manipula classes de cor.
- **Acessibilidade:** o contêiner usa `role="status"` e `aria-live="polite"`, então leitores de tela anunciam as mudanças sem interromper. O ponto é decorativo (`aria-hidden`).
- **Limpeza do efeito:** ao desmontar, o hook cancela o temporizador e ignora respostas atrasadas, evitando atualizar um componente que já saiu da tela.
- **Nunca lança exceção:** `checkApiHealth` trata qualquer falha como "offline".
- **Cores do tema:** `--warning`, `--success` e `--danger` vêm do `global.css` e valem nos temas claro e escuro.

## Uso

```tsx
<header>
  <ApiStatus />
</header>
```

## Links

- [components/](../README.md)
- [useApiHealth](../../hooks/README.md)
- [health.ts](../../services/health.ts)
- [Tipos](../../types/README.md)
- [Recursos](../../assets/README.md)
- [ApiStatus.tsx](./ApiStatus.tsx)
- [ApiStatus.module.css](./ApiStatus.module.css)