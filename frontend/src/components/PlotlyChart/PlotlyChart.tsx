// frontend/src/components/PlotlyChart/PlotlyChart.tsx
/**
 * Integra o Plotly, que manipula o DOM diretamente, ao React.
 *
 * @packageDocumentation
 */

import Plotly, {
  type Layout,
  type ScatterMapTrace,
  type ScatterTrace,
} from "plotly.js-dist";
import { useEffect, useRef, type ReactElement } from "react";

import styles from "./PlotlyChart.module.css";

/** Propriedades de {@link PlotlyChart}. */
interface PlotlyChartProps {
  /** Séries a desenhar. */
  data: Array<ScatterTrace | ScatterMapTrace>;
  /** Aparência do gráfico. */
  layout: Layout;
  /** Descrição para leitores de tela. */
  label: string;
}

/**
 * Desenha e atualiza um gráfico dentro de um `div`.
 *
 * @param props - Propriedades do componente.
 * @returns O contêiner do gráfico.
 */
export function PlotlyChart({ data, layout, label }: PlotlyChartProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);

  // Libera os recursos apenas quando o componente sai da tela.
  useEffect(() => {
    const element = containerRef.current;
    return () => {
      if (element) Plotly.purge(element);
    };
  }, []);

  // `react` cria o gráfico na primeira vez e depois só aplica as mudanças.
  useEffect(() => {
    if (!containerRef.current) return;
    void Plotly.react(containerRef.current, data, layout, {
      responsive: true,
      displaylogo: false,
    });
  }, [data, layout]);

  return (
    <div
      ref={containerRef}
      className={styles.chart}
      role="figure"
      aria-label={label}
    />
  );
}
