// frontend/src/components/SolarCRUD/SolarRead.tsx
/**
 * Consulta de um registro pelo ID.
 *
 * @packageDocumentation
 */

import { useState, type ReactElement, type SubmitEvent } from "react";

import { getGenerationReading } from "../../services/generationReadings";
import { getErrorMessage } from "../../services/http";
import { getSolarPlant } from "../../services/solarPlants";
import type { EntityType, GenerationReading, SolarPlant } from "../../types/solar";
import { MESSAGES } from "../../constants/messages";
import { formatDate } from "../../utils/format";
import styles from "./SolarCRUD.module.css";

/** Propriedades de {@link SolarRead}. */
interface SolarReadProps {
  /** Entidade em edição: instalação ou leitura. */
  entity: EntityType;
}

/** Situação da última consulta. */
type SearchResult =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "plant"; plant: SolarPlant }
  | { kind: "reading"; reading: GenerationReading }
  | { kind: "error"; message: string };

/**
 * Consulta a API pelo ID (`GET /.../{id}`) e exibe o resultado.
 *
 * @param props - Propriedades do componente.
 * @returns O formulário de busca e o resultado.
 */
export function SolarRead({ entity }: SolarReadProps): ReactElement {
  const [searchId, setSearchId] = useState("");
  const [result, setResult] = useState<SearchResult>({ kind: "idle" });

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const id = Number(searchId);
    setResult({ kind: "loading" });
    try {
      setResult(
        entity === "plant"
          ? { kind: "plant", plant: await getSolarPlant(id) }
          : { kind: "reading", reading: await getGenerationReading(id) },
      );
    } catch (error) {
      setResult({ kind: "error", message: getErrorMessage(error) });
    }
  };

  const foundPlant = result.kind === "plant" ? result.plant : undefined;
  const foundReading = result.kind === "reading" ? result.reading : undefined;

  return (
    <div className={styles.wrapper}>
      <form className={styles.inlineForm} onSubmit={handleSubmit}>
        <label className={styles.inlineField}>
          <span>{entity === "plant" ? MESSAGES.crud.idLookup.searchLabelPlant : MESSAGES.crud.idLookup.searchLabelReading}</span>
          <input
            type="number"
            required
            min={1}
            value={searchId}
            onChange={(event) => setSearchId(event.target.value)}
            placeholder={MESSAGES.crud.idLookup.placeholder}
          />
        </label>

        <button
          type="submit"
          className={styles.submitButton}
          disabled={result.kind === "loading"}
        >
          {MESSAGES.crud.buttons.search}
        </button>
      </form>

      {result.kind !== "idle" && (
        <div className={styles.resultBox} role="status">
          {foundPlant && (
            <p className={styles.resultText}>
              <strong>
                #{foundPlant.id} — {foundPlant.name}
              </strong>{" "}
              | {foundPlant.power_kwp} kWp | Lat: {foundPlant.latitude}, Lon:{" "}
              {foundPlant.longitude}
            </p>
          )}

          {foundReading && (
            <p className={styles.resultText}>
              <strong>#{foundReading.id}</strong> (Usina #{foundReading.solar_plant_id}) |{" "}
              {formatDate(foundReading.reading_date)} |{" "}
              <strong>{foundReading.energy_kwh} kWh</strong>
              {foundReading.notes ? ` — ${foundReading.notes}` : ""}
            </p>
          )}

          {result.kind === "loading" && <p className={styles.notFound}>Buscando...</p>}
          {result.kind === "error" && <p className={styles.errorMessage}>{result.message}</p>}
        </div>
      )}
    </div>
  );
}
