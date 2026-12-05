// frontend/src/components/GenerationReadingList/GenerationReadingList.tsx
/**
 * Lista de leituras de geração de uma instalação solar.
 *
 * @packageDocumentation
 */

import type { ReactElement } from "react";

import type { GenerationReading } from "../../types/solar";
import { formatDate } from "../../utils/format";
import styles from "./GenerationReadingList.module.css";

/** Propriedades de {@link GenerationReadingList}. */
interface GenerationReadingListProps {
  /** Leituras de uma única instalação, em qualquer ordem. */
  readings: GenerationReading[];
}

/**
 * Exibe as leituras em ordem crescente de data.
 *
 * @param props - Propriedades do componente.
 * @returns A lista ou um aviso quando não há leituras.
 */
export function GenerationReadingList({
  readings,
}: GenerationReadingListProps): ReactElement {
  if (readings.length === 0) {
    return <p className={styles.empty}>Nenhuma leitura registrada.</p>;
  }

  // Datas ISO podem ser ordenadas como texto; a cópia preserva a prop.
  const sortedReadings = [...readings].sort((a, b) =>
    a.reading_date.localeCompare(b.reading_date),
  );

  return (
    <ul className={styles.list}>
      {sortedReadings.map((reading) => (
        <li key={reading.id} className={styles.item}>
          <div className={styles.row}>
            <span className={styles.date}>
              #{reading.id} · {formatDate(reading.reading_date)}
            </span>
            <strong className={styles.energy}>{reading.energy_kwh} kWh</strong>
          </div>
          {reading.notes && <p className={styles.notes}>{reading.notes}</p>}
        </li>
      ))}
    </ul>
  );
}
