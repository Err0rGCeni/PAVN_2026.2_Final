// frontend/src/components/SolarCRUD/converters.ts
/**
 * Conversão entre os textos dos formulários e os tipos da API.
 *
 * @packageDocumentation
 */

import type {
  GenerationReading,
  GenerationReadingCreate,
  SolarPlant,
  SolarPlantCreate,
} from "../../types/solar";
import type { PlantFormValues, ReadingFormValues } from "./validation";

/**
 * Converte o formulário de instalação no corpo da requisição.
 *
 * @param values - Formulário já validado.
 * @returns Dados da instalação prontos para envio.
 */
export function toPlantPayload(values: PlantFormValues): SolarPlantCreate {
  return {
    name: values.name.trim(),
    power_kwp: Number(values.powerKwp),
    latitude: Number(values.latitude),
    longitude: Number(values.longitude),
  };
}

/**
 * Converte o formulário de leitura no corpo da requisição.
 *
 * @param values - Formulário já validado.
 * @returns Dados da leitura prontos para envio (`notes` vazio vira `null`).
 */
export function toReadingPayload(
  values: ReadingFormValues,
): GenerationReadingCreate {
  return {
    solar_plant_id: Number(values.plantId),
    reading_date: values.readingDate,
    energy_kwh: Number(values.energyKwh),
    notes: values.notes.trim() || null,
  };
}

/**
 * Converte uma instalação em valores de formulário.
 *
 * @param plant - Instalação existente.
 * @returns Valores para preencher o formulário de edição.
 */
export function toPlantForm(plant: SolarPlant): PlantFormValues {
  return {
    name: plant.name,
    powerKwp: String(plant.power_kwp),
    latitude: String(plant.latitude),
    longitude: String(plant.longitude),
  };
}

/**
 * Converte uma leitura em valores de formulário.
 *
 * @param reading - Leitura existente.
 * @returns Valores para preencher o formulário de edição.
 */
export function toReadingForm(reading: GenerationReading): ReadingFormValues {
  return {
    plantId: String(reading.solar_plant_id),
    readingDate: reading.reading_date,
    energyKwh: String(reading.energy_kwh),
    notes: reading.notes ?? "",
  };
}
