// frontend/src/services/api.ts
/**
 * Configuração compartilhada pelos serviços de acesso à API.
 *
 * @packageDocumentation
 */

/**
 * URL base da API, lida de `VITE_API_URL`.
 *
 * @defaultValue `"http://localhost:8000"`
 */
export const API_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:8000";
