// frontend/src/components/SolarRadiationPanel/SolarRadiationPanel.tsx
/**
 * Tabela diária de radiação solar e geração registrada.
 *
 * @packageDocumentation
 */

import type { ReactElement } from "react";

import { MESSAGES } from "../../constants/messages";
import type { DailySolarRadiation } from "../../types/radiation";
import type { GenerationReading } from "../../types/solar";
import { formatDate } from "../../utils/format";
import styles from "./SolarRadiationPanel.module.css";

/** Propriedades de {@link SolarRadiationPanel}. */
interface SolarRadiationPanelProps {
  /** Dias devolvidos pela consulta de radiação. */
  days: DailySolarRadiation[];
  /** Somente as leituras da instalação consultada. */
  readings: GenerationReading[];
}

/**
 * Cruza radiação e geração pela data. Não faz consultas: recebe os dados.
 *
 * @param props - Propriedades do componente.
 * @returns A tabela.
 */
export function SolarRadiationPanel({
  days,
  readings,
}: SolarRadiationPanelProps): ReactElement {
  const text = MESSAGES.radiation;
  const energyByDate = new Map(
    readings.map((reading) => [reading.reading_date, reading.energy_kwh]),
  );

  // `??` mantém o 0; o traço só aparece quando não há dado.
  const display = (value: number | null | undefined): string | number =>
    value ?? text.noValue;

  return (
    <section className={styles.panel} aria-label={text.title}>
      <h2 className={styles.title}>{text.title}</h2>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">{text.columns.day}</th>
              <th scope="col">{text.columns.radiation}</th>
              <th scope="col">{text.columns.sunshine}</th>
              <th scope="col">{text.columns.energy}</th>
            </tr>
          </thead>
          <tbody>
            {days.map((item) => (
              <tr key={item.day}>
                <th scope="row">{formatDate(item.day)}</th>
                <td>{display(item.radiation_kwh_m2)}</td>
                <td>{display(item.sunshine_hours)}</td>
                <td>{display(energyByDate.get(item.day))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className={styles.message}>{text.footnote}</p>
    </section>
  );
}
