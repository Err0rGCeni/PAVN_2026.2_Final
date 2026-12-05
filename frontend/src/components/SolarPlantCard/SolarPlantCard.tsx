// frontend/src/components/SolarPlantCard/SolarPlantCard.tsx
/**
 * Card de uma instalação solar e suas leituras (relacionamento 1:N).
 *
 * @packageDocumentation
 */

import type { ReactElement } from "react";

import type { GenerationReading, SolarPlant } from "../../types/solar";
import { GenerationReadingList } from "../GenerationReadingList";
import styles from "./SolarPlantCard.module.css";

/** Propriedades de {@link SolarPlantCard}. */
interface SolarPlantCardProps {
  /** Instalação exibida. */
  plant: SolarPlant;
  /** Somente as leituras desta instalação. */
  readings: GenerationReading[];
}

/**
 * Mostra os dados da instalação e a lista das suas leituras.
 *
 * @param props - Propriedades do componente.
 * @returns O card.
 */
export function SolarPlantCard({
  plant,
  readings,
}: SolarPlantCardProps): ReactElement {
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <div>
          <h3 className={styles.title}>{plant.name}</h3>
          <span className={styles.coords}>
            ID: {plant.id} | Lat: {plant.latitude} | Lon: {plant.longitude}
          </span>
        </div>
        <span className={styles.badge}>{plant.power_kwp} kWp</span>
      </header>

      <section className={styles.readingsSection}>
        <h4 className={styles.subtitle}>
          Leituras de Geração ({readings.length})
        </h4>
        <GenerationReadingList readings={readings} />
      </section>
    </article>
  );
}
