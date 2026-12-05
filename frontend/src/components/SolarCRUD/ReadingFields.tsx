// frontend/src/components/SolarCRUD/ReadingFields.tsx
/**
 * Campos de formulário de uma leitura de geração.
 *
 * @packageDocumentation
 */

import type { ReactElement } from "react";

import type { GenerationReading, SolarPlant } from "../../types/solar";
import { MESSAGES } from "../../constants/messages";
import { getHintClass } from "./hints";
import { validateReadingFields, type ReadingFormValues } from "./validation";
import styles from "./SolarCRUD.module.css";

/** Propriedades de {@link ReadingFields}. */
interface ReadingFieldsProps {
  /** Valores atuais dos campos. */
  values: ReadingFormValues;
  /** Chamado com os novos valores a cada alteração. */
  onChange: (values: ReadingFormValues) => void;
  /** Instalações carregadas da API. */
  plants: SolarPlant[];
  /** Leituras carregadas da API. */
  readings: GenerationReading[];
  /** Leitura em edição. */
  ignoreReadingId?: number;
  /** Trava a instalação: a API não permite trocá-la em uma leitura. */
  isPlantLocked?: boolean;
}

/**
 * Campos controlados, reutilizados na criação e na atualização.
 *
 * @param props - Propriedades do componente.
 * @returns Os campos com suas dicas de validação.
 */
export function ReadingFields({
  values,
  onChange,
  plants,
  readings,
  ignoreReadingId,
  isPlantLocked = false,
}: ReadingFieldsProps): ReactElement {
  const validation = validateReadingFields(
    values,
    plants,
    readings,
    ignoreReadingId,
  );
  const setField = (field: keyof ReadingFormValues, value: string): void =>
    onChange({ ...values, [field]: value });

  return (
    <>
      <label className={styles.field}>
        <span>{MESSAGES.readingFields.plant.label}</span>
        <select
          required
          disabled={isPlantLocked}
          value={values.plantId}
          onChange={(event) => setField("plantId", event.target.value)}
        >
          <option value="" disabled>
            {MESSAGES.readingFields.plant.placeholder}
          </option>
          {plants.map((plant) => (
            <option key={plant.id} value={plant.id}>
              #{plant.id} - {plant.name}
            </option>
          ))}
        </select>
        <span className={getHintClass(values.plantId, validation.isPlantIdValid)}>
          {isPlantLocked
            ? MESSAGES.readingFields.plant.hintLocked
            : validation.isPlantIdValid
              ? MESSAGES.readingFields.plant.hintSelected
              : MESSAGES.readingFields.plant.hintRequired}
        </span>
      </label>

      <label className={styles.field}>
        <span>{MESSAGES.readingFields.readingDate.label}</span>
        <input
          type="date"
          required
          value={values.readingDate}
          onChange={(event) => setField("readingDate", event.target.value)}
        />
        <span className={getHintClass(values.readingDate, validation.isDateValid)}>
          {validation.hasDuplicateDate
            ? MESSAGES.readingFields.readingDate.hintDuplicate
            : MESSAGES.readingFields.readingDate.hintDefault}
        </span>
      </label>

      <label className={styles.field}>
        <span>{MESSAGES.readingFields.energyKwh.label}</span>
        <input
          type="number"
          step="any"
          min={0}
          required
          value={values.energyKwh}
          onChange={(event) => setField("energyKwh", event.target.value)}
          placeholder={MESSAGES.readingFields.energyKwh.placeholder}
        />
        <span className={getHintClass(values.energyKwh, validation.isEnergyValid)}>
          {MESSAGES.readingFields.energyKwh.hint}
        </span>
      </label>

      <label className={styles.field}>
        <span>{MESSAGES.readingFields.notes.label}</span>
        <input
          type="text"
          maxLength={500}
          value={values.notes}
          onChange={(event) => setField("notes", event.target.value)}
          placeholder={MESSAGES.readingFields.notes.placeholder}
        />
        <span className={getHintClass(values.notes, validation.isNotesValid)}>
          {MESSAGES.readingFields.notes.hint(values.notes.trim().length, 500)}
        </span>
      </label>
    </>
  );
}
