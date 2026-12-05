// frontend/src/env.d.ts
/// <reference types="vite/client" />

/** Variáveis de ambiente expostas pelo Vite (prefixo `VITE_`). */
interface ImportMetaEnv {
  /** URL base da API REST (sem barra final). */
  readonly VITE_API_URL?: string;
}

/** Acrescenta a tipagem das variáveis a `import.meta`. */
interface ImportMeta {
  /** Variáveis de ambiente disponíveis no navegador. */
  readonly env: ImportMetaEnv;
}
