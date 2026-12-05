// frontend/src/pages/Analysis/Analysis.tsx
/**
 * Página de análise: filtros, gráfico, mapa e tabela de uma instalação.
 *
 * @packageDocumentation
 */

import { useState, type ReactElement } from "react";

import { GenerationChart } from "../../components/GenerationChart";
import { PlantMap } from "../../components/PlantMap";
import { SolarRadiationPanel } from "../../components/SolarRadiationPanel";
import { MESSAGES } from "../../constants/messages";
import { useSolarData } from "../../hooks/useSolarData";
import { useSolarRadiation } from "../../hooks/useSolarRadiation";
import styles from "./Analysis.module.css";

/** Opções de período, em dias anteriores a hoje. */
const PERIOD_OPTIONS: readonly number[] = [7, 30, 92];

/**
 * Mantém a instalação e o período escolhidos e faz uma única consulta,
 * compartilhada pelas visualizações.
 *
 * @returns O elemento da página.
 */
export function Analysis(): ReactElement {
  const { plants, readings, isLoading, loadError, reload } = useSolarData();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [pastDays, setPastDays] = useState(7);

  // Sem escolha, usa a primeira instalação.
  const plant = plants.find((item) => item.id === selectedId) ?? plants[0];
  const radiationQuery = useSolarRadiation(plant, pastDays);
  const text = MESSAGES.radiation;

  if (isLoading) {
    return <p role="status">{MESSAGES.home.loading}</p>;
  }

  if (loadError) {
    return (
      <div role="alert">
        <p className={styles.error}>{loadError}</p>
        <button type="button" onClick={() => void reload()}>
          {text.retry}
        </button>
      </div>
    );
  }

  if (!plant) {
    return <p>{text.noPlants}</p>;
  }

  const plantReadings = readings.filter(
    (reading) => reading.solar_plant_id === plant.id,
  );

  return (
    <div className={styles.container}>
      <div className={styles.controls}>
        <label className={styles.control}>
          {text.plantLabel}
          <select
            value={plant.id}
            onChange={(event) => setSelectedId(Number(event.target.value))}
          >
            {plants.map((item) => (
              <option key={item.id} value={item.id}>
                #{item.id} - {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.control}>
          {text.periodLabel}
          <select
            value={pastDays}
            onChange={(event) => setPastDays(Number(event.target.value))}
          >
            {PERIOD_OPTIONS.map((days) => (
              <option key={days} value={days}>
                {text.periodOption(days)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <PlantMap plant={plant} />

      {radiationQuery.isLoading && <p role="status">{text.loading}</p>}

      {radiationQuery.error && (
        <div role="alert">
          <p className={styles.error}>{radiationQuery.error}</p>
          <button type="button" onClick={radiationQuery.retry}>
            {text.retry}
          </button>
        </div>
      )}

      {radiationQuery.radiation && (
        <>
          <GenerationChart
            days={radiationQuery.radiation.days}
            readings={plantReadings}
          />
          <SolarRadiationPanel
            days={radiationQuery.radiation.days}
            readings={plantReadings}
          />
        </>
      )}
    </div>
  );
}
