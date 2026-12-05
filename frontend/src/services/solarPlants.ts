// frontend/src/services/solarPlants.ts
/**
 * Chamadas CRUD de instalações (`/solar-plants`).
 *
 * @packageDocumentation
 */

import type { SolarPlant, SolarPlantCreate, SolarPlantUpdate } from "../types/solar";
import { request, requestAll } from "./http";

/** Rota base; a barra final nas coleções segue o backend. */
const BASE_PATH = "/solar-plants";

/**
 * Lista as instalações, percorrendo todas as páginas.
 *
 * @returns Todos os registros.
 * @throws {@link ApiError} Se a consulta falhar.
 */
export function listSolarPlants(): Promise<SolarPlant[]> {
  return requestAll<SolarPlant>(`${BASE_PATH}/`);
}

/**
 * Busca uma instalação.
 *
 * @param id - Identificador do registro.
 * @returns O registro devolvido pela API.
 * @throws {@link ApiError} 404 se não existir.
 */
export function getSolarPlant(id: number): Promise<SolarPlant> {
  return request<SolarPlant>(`${BASE_PATH}/${id}`);
}

/**
 * Cadastra uma instalação.
 *
 * @param data - Campos enviados no corpo.
 * @returns O registro devolvido pela API.
 * @throws {@link ApiError} 422 dados inválidos.
 */
export function createSolarPlant(data: SolarPlantCreate): Promise<SolarPlant> {
  return request<SolarPlant>(`${BASE_PATH}/`, { method: "POST", body: data });
}

/**
 * Atualiza parcialmente uma instalação.
 *
 * @param id - Identificador do registro.
 * @param data - Campos enviados no corpo.
 * @returns O registro devolvido pela API.
 * @throws {@link ApiError} 404, 422 dados inválidos.
 */
export function updateSolarPlant(id: number, data: SolarPlantUpdate): Promise<SolarPlant> {
  return request<SolarPlant>(`${BASE_PATH}/${id}`, { method: "PATCH", body: data });
}

/**
 * Exclui uma instalação.
 *
 * @param id - Identificador do registro.
 * @throws {@link ApiError} 404 se não existir.
 */
export function deleteSolarPlant(id: number): Promise<void> {
  return request<void>(`${BASE_PATH}/${id}`, { method: "DELETE" });
}
