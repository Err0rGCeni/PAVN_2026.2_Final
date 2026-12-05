// frontend/src/components/SolarCRUD/SolarUpdate.tsx
/**
 * Formulário de atualização.
 *
 * @packageDocumentation
 */

import { useState, type ReactElement, type SubmitEvent } from "react";

import { MESSAGES } from "../../constants/messages";
import type {
  EntityType,
  GenerationReading,
  GenerationReadingUpdate,
  SolarPlant,
  SolarPlantUpdate,
} from "../../types/solar";
import {
  toPlantForm,
  toPlantPayload,
  toReadingForm,
  toReadingPayload,
} from "./converters";
import { getHintClass } from "./hints";
import { PlantFields } from "./PlantFields";
import { ReadingFields } from "./ReadingFields";
import {
  EMPTY_PLANT_FORM,
  EMPTY_READING_FORM,
  validatePlantFields,
  validateReadingFields,
} from "./validation";
import styles from "./SolarCRUD.module.css";

/** Propriedades de {@link SolarUpdate}. */
interface SolarUpdateProps {
  /** Entidade em edição: instalação ou leitura. */
  entity: EntityType;
  /** Instalações carregadas da API. */
  plants: SolarPlant[];
  /** Leituras carregadas da API. */
  readings: GenerationReading[];
  /** Atualiza uma instalação; resolve `true` em caso de sucesso. */
  onUpdatePlant: (id: number, data: SolarPlantUpdate) => Promise<boolean>;
  /** Atualiza uma leitura; resolve `true` em caso de sucesso. */
  onUpdateReading: (id: number, data: GenerationReadingUpdate) => Promise<boolean>;
}

/**
 * Busca o registro pelo ID, preenche o formulário e envia as alterações.
 *
 * @param props - Propriedades do componente.
 * @returns O formulário.
 */
export function SolarUpdate({
  entity,
  plants,
  readings,
  onUpdatePlant,
  onUpdateReading,
}: SolarUpdateProps): ReactElement {
  const [targetId, setTargetId] = useState("");
  const [plantForm, setPlantForm] = useState(EMPTY_PLANT_FORM);
  const [readingForm, setReadingForm] = useState(EMPTY_READING_FORM);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const parsedId = Number(targetId);
  const records: ReadonlyArray<{ id: number }> =
    entity === "plant" ? plants : readings;
  const isIdValid = records.some((record) => record.id === parsedId);

  const areFieldsValid =
    entity === "plant"
      ? validatePlantFields(plantForm).isFormValid
      : validateReadingFields(readingForm, plants, readings, parsedId).isFormValid;
  const isFormValid = isIdValid && areFieldsValid;

  // Um ID sem registro limpa os campos, para não sobrar dado de outro ID.
  const handleIdChange = (rawId: string): void => {
    setTargetId(rawId);
    const id = Number(rawId);

    if (entity === "plant") {
      const plant = plants.find((item) => item.id === id);
      setPlantForm(plant ? toPlantForm(plant) : EMPTY_PLANT_FORM);
    } else {
      const reading = readings.find((item) => item.id === id);
      setReadingForm(reading ? toReadingForm(reading) : EMPTY_READING_FORM);
    }
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!isFormValid || isSubmitting) return;
    setIsSubmitting(true);
    let succeeded: boolean;

    if (entity === "plant") {
      succeeded = await onUpdatePlant(parsedId, toPlantPayload(plantForm));
    } else {
      const { reading_date, energy_kwh, notes } = toReadingPayload(readingForm);
      succeeded = await onUpdateReading(parsedId, { reading_date, energy_kwh, notes });
    }

    if (succeeded) handleIdChange("");
    setIsSubmitting(false);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.fieldsGrid}>
        <label className={styles.field}>
          <span>{entity === "plant" ? MESSAGES.crud.idLookup.labelPlant : MESSAGES.crud.idLookup.labelReading}</span>
          <input
            type="number"
            required
            min={1}
            value={targetId}
            onChange={(event) => handleIdChange(event.target.value)}
            placeholder={MESSAGES.crud.idLookup.placeholder}
          />
          <span className={getHintClass(targetId, isIdValid)}>
            {targetId === ""
              ? MESSAGES.crud.idLookup.hintEmpty
              : isIdValid
                ? MESSAGES.crud.idLookup.hintFound
                : MESSAGES.crud.idLookup.hintNotFound}
          </span>
        </label>

        {entity === "plant" ? (
          <PlantFields values={plantForm} onChange={setPlantForm} />
        ) : (
          <ReadingFields
            values={readingForm}
            onChange={setReadingForm}
            plants={plants}
            readings={readings}
            ignoreReadingId={parsedId}
            isPlantLocked
          />
        )}
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.submitButton} disabled={!isFormValid || isSubmitting}>
          {isSubmitting ? MESSAGES.crud.buttons.updating : MESSAGES.crud.buttons.update}
        </button>
      </div>
    </form>
  );
}
