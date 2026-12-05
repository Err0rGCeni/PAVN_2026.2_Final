// frontend/src/components/SolarCRUD/SolarCreate.tsx
/**
 * Formulário de criação.
 *
 * @packageDocumentation
 */

import { useState, type ReactElement, type SubmitEvent } from "react";

import type {
  EntityType,
  GenerationReading,
  GenerationReadingCreate,
  SolarPlant,
  SolarPlantCreate,
} from "../../types/solar";
import { MESSAGES } from "../../constants/messages";
import { toPlantPayload, toReadingPayload } from "./converters";
import { PlantFields } from "./PlantFields";
import { ReadingFields } from "./ReadingFields";
import {
  EMPTY_PLANT_FORM,
  EMPTY_READING_FORM,
  validatePlantFields,
  validateReadingFields,
} from "./validation";
import styles from "./SolarCRUD.module.css";

/** Propriedades de {@link SolarCreate}. */
interface SolarCreateProps {
  /** Entidade em edição: instalação ou leitura. */
  entity: EntityType;
  /** Instalações carregadas da API. */
  plants: SolarPlant[];
  /** Leituras carregadas da API. */
  readings: GenerationReading[];
  /** Cadastra uma instalação; resolve `true` em caso de sucesso. */
  onCreatePlant: (data: SolarPlantCreate) => Promise<boolean>;
  /** Registra uma leitura; resolve `true` em caso de sucesso. */
  onCreateReading: (data: GenerationReadingCreate) => Promise<boolean>;
}

/**
 * Cria uma instalação ou uma leitura, conforme `entity`.
 *
 * @param props - Propriedades do componente.
 * @returns O formulário.
 */
export function SolarCreate({
  entity,
  plants,
  readings,
  onCreatePlant,
  onCreateReading,
}: SolarCreateProps): ReactElement {
  const [plantForm, setPlantForm] = useState(EMPTY_PLANT_FORM);
  const [readingForm, setReadingForm] = useState(EMPTY_READING_FORM);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const isFormValid =
    entity === "plant"
      ? validatePlantFields(plantForm).isFormValid
      : validateReadingFields(readingForm, plants, readings).isFormValid;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!isFormValid || isSubmitting) return;
    setIsSubmitting(true);

    if (entity === "plant") {
      // O formulário só é limpo se a API aceitar os dados.
      if (await onCreatePlant(toPlantPayload(plantForm))) {
        setPlantForm(EMPTY_PLANT_FORM);
      }
    } else if (await onCreateReading(toReadingPayload(readingForm))) {
      setReadingForm(EMPTY_READING_FORM);
    }
    setIsSubmitting(false);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.fieldsGrid}>
        {entity === "plant" ? (
          <PlantFields values={plantForm} onChange={setPlantForm} />
        ) : (
          <ReadingFields
            values={readingForm}
            onChange={setReadingForm}
            plants={plants}
            readings={readings}
          />
        )}
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.submitButton} disabled={!isFormValid || isSubmitting}>
          {isSubmitting ? MESSAGES.crud.buttons.saving : MESSAGES.crud.buttons.save}
        </button>
      </div>
    </form>
  );
}
