// frontend/src/components/SolarCRUD/SolarDelete.tsx
/**
 * Formulário de exclusão.
 *
 * @packageDocumentation
 */

import { useState, type ReactElement, type SubmitEvent } from "react";

import type { EntityType, GenerationReading, SolarPlant } from "../../types/solar";
import { MESSAGES } from "../../constants/messages";
import { getHintClass } from "./hints";
import styles from "./SolarCRUD.module.css";

/** Propriedades de {@link SolarDelete}. */
interface SolarDeleteProps {
  /** Entidade em edição: instalação ou leitura. */
  entity: EntityType;
  /** Instalações carregadas da API. */
  plants: SolarPlant[];
  /** Leituras carregadas da API. */
  readings: GenerationReading[];
  /** Exclui uma instalação; resolve `true` em caso de sucesso. */
  onDeletePlant: (id: number) => Promise<boolean>;
  /** Exclui uma leitura; resolve `true` em caso de sucesso. */
  onDeleteReading: (id: number) => Promise<boolean>;
}

/**
 * Exclui um registro existente, após confirmação do usuário.
 *
 * @param props - Propriedades do componente.
 * @returns O formulário.
 */
export function SolarDelete({
  entity,
  plants,
  readings,
  onDeletePlant,
  onDeleteReading,
}: SolarDeleteProps): ReactElement {
  const [targetId, setTargetId] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const id = Number(targetId);
  const records: ReadonlyArray<{ id: number }> =
    entity === "plant" ? plants : readings;
  const isIdValid = records.some((record) => record.id === id);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!isIdValid || isSubmitting) return;

    const message =
      entity === "plant"
        ? MESSAGES.crud.confirmDelete.plant(id)
        : MESSAGES.crud.confirmDelete.reading(id);
    if (!window.confirm(message)) return;

    setIsSubmitting(true);
    const remove = entity === "plant" ? onDeletePlant : onDeleteReading;
    if (await remove(id)) setTargetId("");
    setIsSubmitting(false);
  };

  return (
    <form className={styles.inlineForm} onSubmit={handleSubmit}>
      <label className={styles.inlineField}>
        <span>ID {entity === "plant" ? `da ${MESSAGES.crud.entities.plant}` : `da ${MESSAGES.crud.entities.reading}`}</span>
        <input
          type="number"
          required
          min={1}
          value={targetId}
          onChange={(event) => setTargetId(event.target.value)}
          placeholder="Ex: 1"
        />
        <span className={getHintClass(targetId, isIdValid)}>
          {targetId !== "" && !isIdValid ? MESSAGES.crud.idLookup.hintNotFound : MESSAGES.crud.idLookup.hintEmpty}
        </span>
      </label>

      <button type="submit" className={styles.submitDanger} disabled={!isIdValid || isSubmitting}>
        {isSubmitting ? MESSAGES.crud.buttons.deleting : MESSAGES.crud.buttons.delete}
      </button>
    </form>
  );
}
