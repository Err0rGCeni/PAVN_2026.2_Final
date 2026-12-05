// frontend/src/components/PlantMap/PlantMap.tsx
/**
 * Mapa com a localização de uma instalação.
 *
 * @packageDocumentation
 */

import type { Layout, ScatterMapTrace } from "plotly.js-dist";
import type { ReactElement } from "react";

import { MESSAGES } from "../../constants/messages";
import type { SolarPlant } from "../../types/solar";
import { PlotlyChart } from "../PlotlyChart";

/** Aproximação inicial do mapa (nível de cidade). */
const INITIAL_ZOOM = 11;

/** Propriedades de {@link PlantMap}. */
interface PlantMapProps {
  /** Instalação exibida. */
  plant: SolarPlant;
}

/**
 * Marca a instalação sobre o OpenStreetMap, sem chave de acesso.
 *
 * @param props - Propriedades do componente.
 * @returns O mapa.
 */
export function PlantMap({ plant }: PlantMapProps): ReactElement {
  const title = MESSAGES.analysis.mapTitle(plant.name);

  const data: ScatterMapTrace[] = [
    {
      type: "scattermap",
      mode: "markers",
      lat: [plant.latitude],
      lon: [plant.longitude],
      text: [plant.name],
      marker: { size: 14, color: "#dc2626" },
    },
  ];

  const layout: Layout = {
    title: { text: title },
    height: 380,
    margin: { t: 50, r: 0, b: 0, l: 0 },
    map: {
      style: "open-street-map",
      center: { lat: plant.latitude, lon: plant.longitude },
      zoom: INITIAL_ZOOM,
    },
  };

  return <PlotlyChart data={data} layout={layout} label={title} />;
}
