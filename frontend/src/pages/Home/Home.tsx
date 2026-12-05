// frontend/src/pages/Home/Home.tsx
/**
 * Página inicial: painel CRUD e instalações.
 *
 * @packageDocumentation
 */

import type { ReactElement } from "react";

import { SolarCRUD } from "../../components/SolarCRUD";
import { SolarPlantCard } from "../../components/SolarPlantCard";
import { useSolarData } from "../../hooks/useSolarData";
import styles from "./Home.module.css";

/**
 * Exibe os dados da API e liga o painel CRUD às ações do hook.
 *
 * @returns O elemento da página.
 */
export function Home(): ReactElement {
  const data = useSolarData();
  const { plants, readings, isLoading, loadError, feedback } = data;

  if (isLoading) {
    return <p role="status">Carregando dados...</p>;
  }

  return (
    <div className={styles.container}>
      {loadError && (
        <div role="alert">
          <p className={styles.errorMessage}>{loadError}</p>
          <button type="button" onClick={() => void data.reload()}>
            Tentar novamente
          </button>
        </div>
      )}

      <SolarCRUD
        plants={plants}
        readings={readings}
        onCreatePlant={data.createPlant}
        onUpdatePlant={data.updatePlant}
        onDeletePlant={data.deletePlant}
        onCreateReading={data.createReading}
        onUpdateReading={data.updateReading}
        onDeleteReading={data.deleteReading}
      />

      {feedback && (
        <p
          role={feedback.kind === "error" ? "alert" : "status"}
          className={
            feedback.kind === "error" ? styles.errorMessage : styles.successMessage
          }
        >
          {feedback.message}
        </p>
      )}

      <section aria-label="Instalações Solares">
        <h2 className={styles.sectionTitle}>Instalações Solares</h2>
        {plants.length === 0 && !loadError && <p>Nenhuma instalação cadastrada.</p>}
        <div className={styles.plantsGrid}>
          {plants.map((plant) => (
            <SolarPlantCard
              key={plant.id}
              plant={plant}
              readings={readings.filter((reading) => reading.solar_plant_id === plant.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
