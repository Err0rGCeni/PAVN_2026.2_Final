// frontend/src/components/SolarCRUD/PlantFields.tsx
/**
 * Campos de formulário de uma instalação solar.
 *
 * @packageDocumentation
 */

import type { ReactElement } from "react";

import { MESSAGES } from "../../constants/messages";
import { getHintClass } from "./hints";
import { validatePlantFields, type PlantFormValues } from "./validation";
import styles from "./SolarCRUD.module.css";

/** Propriedades de {@link PlantFields}. */
interface PlantFieldsProps {
  /** Valores atuais dos campos. */
  values: PlantFormValues;
  /** Chamado com os novos valores a cada alteração. */
  onChange: (values: PlantFormValues) => void;
}

/**
 * Campos controlados, reutilizados na criação e na atualização.
 *
 * @param props - Propriedades do componente.
 * @returns Os campos com suas dicas de validação.
 */
export function PlantFields({ values, onChange }: PlantFieldsProps): ReactElement {
  const validation = validatePlantFields(values);
  const setField = (field: keyof PlantFormValues, value: string): void =>
    onChange({ ...values, [field]: value });

  return (
    <>
      <label className={styles.field}>
        <span>{MESSAGES.plantFields.name.label}</span>
        <input
          type="text"
          required
          maxLength={100}
          value={values.name}
          onChange={(event) => setField("name", event.target.value)}
          placeholder={MESSAGES.plantFields.name.placeholder}
        />
        <span className={getHintClass(values.name, validation.isNameValid)}>
          {MESSAGES.plantFields.name.hint(values.name.trim().length, 100)}
        </span>
      </label>

      <label className={styles.field}>
        <span>{MESSAGES.plantFields.powerKwp.label}</span>
        <input
          type="number"
          step="any"
          min={0}
          required
          value={values.powerKwp}
          onChange={(event) => setField("powerKwp", event.target.value)}
          placeholder={MESSAGES.plantFields.powerKwp.placeholder}
        />
        <span className={getHintClass(values.powerKwp, validation.isPowerValid)}>
          {MESSAGES.plantFields.powerKwp.hint}
        </span>
      </label>

      <label className={styles.field}>
        <span>{MESSAGES.plantFields.latitude.label}</span>
        <input
          type="number"
          step="any"
          min={-90}
          max={90}
          required
          value={values.latitude}
          onChange={(event) => setField("latitude", event.target.value)}
          placeholder={MESSAGES.plantFields.latitude.placeholder}
        />
        <span className={getHintClass(values.latitude, validation.isLatitudeValid)}>
          {MESSAGES.plantFields.latitude.hint}
        </span>
      </label>

      <label className={styles.field}>
        <span>{MESSAGES.plantFields.longitude.label}</span>
        <input
          type="number"
          step="any"
          min={-180}
          max={180}
          required
          value={values.longitude}
          onChange={(event) => setField("longitude", event.target.value)}
          placeholder={MESSAGES.plantFields.longitude.placeholder}
        />
        <span className={getHintClass(values.longitude, validation.isLongitudeValid)}>
          {MESSAGES.plantFields.longitude.hint}
        </span>
      </label>
    </>
  );
}
