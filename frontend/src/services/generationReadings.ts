// frontend/src/services/generationReadings.ts
/**
 * Chamadas CRUD de leituras de geração (`/generation-readings`).
 *
 * @packageDocumentation
 */

import type { GenerationReading, GenerationReadingCreate, GenerationReadingUpdate } from "../types/solar";
import { request, requestAll } from "./http";

/** Rota base; a barra final nas coleções segue o backend. */
const BASE_PATH = "/generation-readings";

/**
 * Lista as leituras, percorrendo todas as páginas.
 *
 * @returns Todos os registros.
 * @throws {@link ApiError} Se a consulta falhar.
 */
export function listGenerationReadings(): Promise<GenerationReading[]> {
  return requestAll<GenerationReading>(`${BASE_PATH}/`);
}

/**
 * Busca uma leitura.
 *
 * @param id - Identificador do registro.
 * @returns O registro devolvido pela API.
 * @throws {@link ApiError} 404 se não existir.
 */
export function getGenerationReading(id: number): Promise<GenerationReading> {
  return request<GenerationReading>(`${BASE_PATH}/${id}`);
}

/**
 * Cadastra uma leitura.
 *
 * @param data - Campos enviados no corpo.
 * @returns O registro devolvido pela API.
 * @throws {@link ApiError} 409 data repetida, 422 dados inválidos.
 */
export function createGenerationReading(data: GenerationReadingCreate): Promise<GenerationReading> {
  return request<GenerationReading>(`${BASE_PATH}/`, { method: "POST", body: data });
}

/**
 * Atualiza parcialmente uma leitura.
 *
 * @param id - Identificador do registro.
 * @param data - Campos enviados no corpo.
 * @returns O registro devolvido pela API.
 * @throws {@link ApiError} 404, 409 data repetida, 422 dados inválidos.
 */
export function updateGenerationReading(id: number, data: GenerationReadingUpdate): Promise<GenerationReading> {
  return request<GenerationReading>(`${BASE_PATH}/${id}`, { method: "PATCH", body: data });
}

/**
 * Exclui uma leitura.
 *
 * @param id - Identificador do registro.
 * @throws {@link ApiError} 404 se não existir.
 */
export function deleteGenerationReading(id: number): Promise<void> {
  return request<void>(`${BASE_PATH}/${id}`, { method: "DELETE" });
}
