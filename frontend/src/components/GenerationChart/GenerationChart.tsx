// frontend/src/components/GenerationChart/GenerationChart.tsx
/**
 * Gráfico de geração registrada e radiação solar por dia.
 *
 * @packageDocumentation
 */

import type { Layout, ScatterTrace } from "plotly.js-dist";
import type { ReactElement } from "react";

import { MESSAGES } from "../../constants/messages";
import type { DailySolarRadiation } from "../../types/radiation";
import type { GenerationReading } from "../../types/solar";
import { PlotlyChart } from "../PlotlyChart";

/** Propriedades de {@link GenerationChart}. */
interface GenerationChartProps {
  /** Dias devolvidos pela consulta de radiação (definem o eixo X). */
  days: DailySolarRadiation[];
  /** Somente as leituras da instalação consultada. */
  readings: GenerationReading[];
}

/**
 * Duas linhas com eixos próprios, pois as unidades são diferentes.
 *
 * @param props - Propriedades do componente.
 * @returns O gráfico.
 */
export function GenerationChart({ days, readings }: GenerationChartProps): ReactElement {
  const text = MESSAGES.analysis.chart;
  const energyByDate = new Map(
    readings.map((reading) => [reading.reading_date, reading.energy_kwh]),
  );
  const dates = days.map((item) => item.day);

  const data: ScatterTrace[] = [
    {
      type: "scatter",
      mode: "lines+markers",
      name: text.energy,
      x: dates,
      // Dia sem leitura fica vazio, e não zero.
      y: dates.map((date) => energyByDate.get(date) ?? null),
    },
    {
      type: "scatter",
      mode: "lines+markers",
      name: text.radiation,
      x: dates,
      y: days.map((item) => item.radiation_kwh_m2),
      yaxis: "y2",
    },
  ];

  const layout: Layout = {
    title: { text: text.title },
    height: 380,
    margin: { t: 50, r: 60, b: 60, l: 60 },
    showlegend: true,
    legend: { orientation: "h", y: -0.2 },
    xaxis: { type: "date", tickformat: "%d/%m" },
    yaxis: { title: { text: text.energy }, rangemode: "tozero" },
    yaxis2: {
      title: { text: text.radiation },
      overlaying: "y",
      side: "right",
      rangemode: "tozero",
    },
  };

  return <PlotlyChart data={data} layout={layout} label={text.title} />;
}
