// frontend/src/services/health.ts
/**
 * Serviço de verificação de saúde da API.
 *
 * @packageDocumentation
 */

import { API_URL } from "./api";

/** Tempo máximo de espera pela resposta da API, em milissegundos. */
const REQUEST_TIMEOUT_MS = 3_000;

/**
 * Consulta a rota raiz (`GET /`) do backend para saber se ela está no ar.
 *
 * @remarks
 * Nunca lança exceção: falhas de rede, tempo esgotado e respostas com
 * erro HTTP são tratados como "offline".
 *
 * @returns `true` se a API respondeu com sucesso; `false` caso contrário.
 */
export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/`, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}
