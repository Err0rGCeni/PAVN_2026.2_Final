// frontend/src/types/solar.ts
/**
 * Tipos do domínio solar, espelhando os schemas do backend.
 *
 * Os campos usam `snake_case` porque são as chaves do JSON da API.
 *
 * @packageDocumentation
 */

/** Instalação fotovoltaica (`SolarPlantRead`). */
export interface SolarPlant {
  /** Identificador gerado pelo banco. */
  id: number;
  /** Nome de identificação (1 a 100 caracteres). */
  name: string;
  /** Potência instalada em kWp (maior que zero). */
  power_kwp: number;
  /** Graus decimais, entre -90 e 90. */
  latitude: number;
  /** Graus decimais, entre -180 e 180. */
  longitude: number;
}

/** Corpo de `POST /solar-plants/`. */
export type SolarPlantCreate = Omit<SolarPlant, "id">;

/** Corpo de `PATCH /solar-plants/{id}`: só os campos enviados mudam. */
export type SolarPlantUpdate = Partial<SolarPlantCreate>;

/** Leitura diária de geração (`GenerationReadingRead`). */
export interface GenerationReading {
  /** Identificador gerado pelo banco. */
  id: number;
  /** Instalação dona da leitura. */
  solar_plant_id: number;
  /** Data no formato ISO `AAAA-MM-DD`. */
  reading_date: string;
  /** Energia gerada no dia, em kWh (não negativa). */
  energy_kwh: number;
  /** Observações (até 500 caracteres); `null` quando não há. */
  notes: string | null;
}

/** Corpo de `POST /generation-readings/`. */
export type GenerationReadingCreate = Omit<GenerationReading, "id">;

/** Corpo de `PATCH /generation-readings/{id}`: a instalação não pode mudar. */
export type GenerationReadingUpdate = Partial<
  Omit<GenerationReading, "id" | "solar_plant_id">
>;

/** Entidade selecionada no painel CRUD. */
export type EntityType = "plant" | "reading";
