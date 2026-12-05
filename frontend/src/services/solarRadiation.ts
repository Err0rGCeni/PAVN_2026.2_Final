// frontend/src/services/solarRadiation.ts
/**
 * Consulta da radiação solar (`/solar-plants/{id}/solar-radiation`).
 *
 * @packageDocumentation
 */

import type { SolarRadiation } from "../types/radiation";
import { request } from "./http";

/** Maior que o limite de 10 s do backend com a Open-Meteo, para o 504 chegar. */
const RADIATION_TIMEOUT_MS = 15_000;

/**
 * Busca a radiação diária no local de uma instalação.
 *
 * @param plantId - Instalação consultada.
 * @param pastDays - Dias anteriores a hoje (0 a 92). Hoje é sempre incluído.
 * @returns A radiação por dia.
 * @throws {@link ApiError} 404, 422, 502 ou 504.
 */
export function getSolarRadiation(
  plantId: number,
  pastDays: number,
): Promise<SolarRadiation> {
  return request<SolarRadiation>(
    `/solar-plants/${plantId}/solar-radiation?past_days=${pastDays}&forecast_days=1`,
    { timeoutMs: RADIATION_TIMEOUT_MS },
  );
}
