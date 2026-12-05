// frontend/src/types/radiation.ts
/**
 * Tipos da radiação solar, espelhando os schemas do backend.
 *
 * @packageDocumentation
 */

/** Valores de um dia (`DailySolarRadiation`). */
export interface DailySolarRadiation {
  /** Data no formato ISO `AAAA-MM-DD`. */
  day: string;
  /** Irradiação diária em kWh/m²; `null` se não houver dado. */
  radiation_kwh_m2: number | null;
  /** Horas de brilho do sol; `null` se não houver dado. */
  sunshine_hours: number | null;
}

/** Resposta de `GET /solar-plants/{id}/solar-radiation` (`SolarRadiationRead`). */
export interface SolarRadiation {
  /** Instalação consultada. */
  solar_plant_id: number;
  /** Latitude usada na consulta. */
  latitude: number;
  /** Longitude usada na consulta. */
  longitude: number;
  /** Valores diários, em ordem cronológica. */
  days: DailySolarRadiation[];
}
