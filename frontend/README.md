---
title: frontend/
tags:
  - frontend
  - react
aliases:
  - Frontend
---

# frontend/

Interface web do **Monitoramento de Geração Solar** (proposta 19), feita com React, TypeScript e Vite. Trabalho final de Programação Avançada 2026.2 (IFCE).

## Funcionalidades

- Cadastro, consulta, alteração e exclusão de instalações e de leituras de geração.
- Visualização das leituras de cada instalação (relação 1:N).
- Gráfico de geração e radiação solar por dia, mapa e tabela (página **Análise**).
- Indicador de conexão com a API e tema claro/escuro.

## Como executar

> [!NOTE]
> Requer Node.js 20.19+ ou 22.12+ e o backend em execução na porta 8000. O passo a passo completo está no [README principal](../README.md).

Na pasta `frontend/`:

```bash
npm install
npm run dev
```

Abra http://localhost:5173.

### Configuração

A URL da API vem de `VITE_API_URL` (padrão `http://localhost:8000`). Para mudar, copiar `.env.example` para `.env.local` e reiniciar o Vite.

### Outros comandos

| Comando | Função |
| :--- | :--- |
| `npm run lint` | Analisa o código com o ESLint |
| `npm run build` | Checa os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Serve localmente o conteúdo de `dist/` |

> [!TIP]
> O backend libera (CORS) apenas a porta 5173. Se o Vite ou o `preview` usar outra porta, o navegador bloqueará as requisições.

## Tecnologias

| Ferramenta | Papel |
| :--- | :--- |
| React | Interface baseada em componentes |
| TypeScript | Tipagem estática |
| Vite | Servidor de desenvolvimento e empacotador |
| Plotly | Gráfico e mapa (OpenStreetMap) |

## Conceitos

- **SPA:** uma única página HTML; o React troca o conteúdo sem recarregar.
- **Tipos:** o Vite não os checa; quem faz isso é o `tsc`, dentro do `build`.

## Links

- [Projeto completo](../README.md)
- [src/](./src/README.md)
