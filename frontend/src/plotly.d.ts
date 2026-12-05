// frontend/src/plotly.d.ts
/**
 * Tipos do `plotly.js-dist`, que não traz os seus.
 *
 * Declara somente o que o projeto usa. Este arquivo não pode ter `import`
 * no topo, ou deixa de ser uma declaração global.
 */

declare module "plotly.js-dist" {
  /** Linha ou pontos em eixos X e Y. */
  export interface ScatterTrace {
    type: "scatter";
    mode: "lines" | "markers" | "lines+markers";
    name: string;
    x: string[];
    /** `null` representa dia sem dado. */
    y: Array<number | null>;
    /** `"y2"` usa o segundo eixo vertical. */
    yaxis?: "y" | "y2";
  }

  /** Pontos sobre um mapa. */
  export interface ScatterMapTrace {
    type: "scattermap";
    mode: "markers";
    lat: number[];
    lon: number[];
    text?: string[];
    marker?: { size?: number; color?: string };
  }

  /** Configuração de um eixo. */
  export interface Axis {
    title?: { text: string };
    type?: "date";
    tickformat?: string;
    overlaying?: "y";
    side?: "left" | "right";
    rangemode?: "tozero";
  }

  /** Aparência do gráfico. */
  export interface Layout {
    title?: { text: string };
    autosize?: boolean;
    height?: number;
    margin?: { t?: number; r?: number; b?: number; l?: number };
    showlegend?: boolean;
    legend?: { orientation?: "h" | "v"; y?: number };
    xaxis?: Axis;
    yaxis?: Axis;
    yaxis2?: Axis;
    map?: {
      style?: string;
      center?: { lat: number; lon: number };
      zoom?: number;
    };
  }

  /** Opções de interação. */
  export interface Config {
    responsive?: boolean;
    displaylogo?: boolean;
  }

  /** Métodos usados da biblioteca. */
  const Plotly: {
    react(
      element: HTMLElement,
      data: Array<ScatterTrace | ScatterMapTrace>,
      layout?: Layout,
      config?: Config,
    ): Promise<unknown>;
    purge(element: HTMLElement): void;
  };

  export default Plotly;
}
