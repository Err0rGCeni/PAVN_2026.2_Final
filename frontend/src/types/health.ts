// frontend/src/types/health.ts
/**
 * Tipos relacionados à verificação de saúde da API.
 *
 * @packageDocumentation
 */

/**
 * Estado de conectividade com a API.
 *
 * @remarks
 * - `checking`: primeira verificação ainda em andamento.
 * - `online`: a API respondeu com sucesso.
 * - `offline`: a API não respondeu ou retornou erro.
 */
export type ApiStatus = "checking" | "online" | "offline";
