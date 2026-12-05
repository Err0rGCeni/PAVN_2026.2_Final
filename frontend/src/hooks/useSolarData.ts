// frontend/src/hooks/useSolarData.ts
/**
 * Estado das instalações e leituras, sincronizado com a API.
 *
 * @packageDocumentation
 */

import { useCallback, useEffect, useState } from "react";

import { MESSAGES } from "../constants/messages";

import {
  createGenerationReading,
  deleteGenerationReading,
  listGenerationReadings,
  updateGenerationReading,
} from "../services/generationReadings";
import { getErrorMessage } from "../services/http";
import {
  createSolarPlant,
  deleteSolarPlant,
  listSolarPlants,
  updateSolarPlant,
} from "../services/solarPlants";
import type {
  GenerationReading,
  GenerationReadingCreate,
  GenerationReadingUpdate,
  SolarPlant,
  SolarPlantCreate,
  SolarPlantUpdate,
} from "../types/solar";

/** Aviso sobre a última operação. */
export interface Feedback {
  /** Tipo do aviso. */
  kind: "success" | "error";
  /** Texto exibido ao usuário. */
  message: string;
}

/**
 * Retorno do hook {@link useSolarData}.
 *
 * @remarks
 * As ações de criação, atualização e exclusão resolvem `true` em caso de
 * sucesso e nunca lançam exceção.
 */
export interface UseSolarDataResult {
  /** Instalações carregadas da API. */
  plants: SolarPlant[];
  /** Leituras carregadas da API. */
  readings: GenerationReading[];
  /** `true` durante a primeira carga ou uma nova tentativa. */
  isLoading: boolean;
  /** Falha ao carregar as listas; `null` se deu certo. */
  loadError: string | null;
  /** Aviso da última operação; `null` se não houver. */
  feedback: Feedback | null;
  /** Carrega as listas novamente, exibindo o estado de carregamento. */
  reload: () => Promise<void>;
  /** Cadastra uma instalação. */
  createPlant: (data: SolarPlantCreate) => Promise<boolean>;
  /** Atualiza uma instalação. */
  updatePlant: (id: number, data: SolarPlantUpdate) => Promise<boolean>;
  /** Exclui uma instalação e suas leituras. */
  deletePlant: (id: number) => Promise<boolean>;
  /** Registra uma leitura. */
  createReading: (data: GenerationReadingCreate) => Promise<boolean>;
  /** Atualiza uma leitura. */
  updateReading: (id: number, data: GenerationReadingUpdate) => Promise<boolean>;
  /** Exclui uma leitura. */
  deleteReading: (id: number) => Promise<boolean>;
}

/**
 * Carrega os dados ao montar e recarrega após cada alteração, de modo que
 * a tela reflita o banco (inclusive a exclusão em cascata).
 *
 * @returns Dados, estados e ações do CRUD.
 */
export function useSolarData(): UseSolarDataResult {
  const [plants, setPlants] = useState<SolarPlant[]>([]);
  const [readings, setReadings] = useState<GenerationReading[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    try {
      const [nextPlants, nextReadings] = await Promise.all([
        listSolarPlants(),
        listGenerationReadings(),
      ]);
      setPlants(nextPlants);
      setReadings(nextReadings);
      setLoadError(null);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // O estado só muda depois das respostas (assíncrono).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const reload = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    await refresh();
  }, [refresh]);

  const mutate = async (
    action: () => Promise<unknown>,
    successMessage: string,
  ): Promise<boolean> => {
    setFeedback(null);
    try {
      await action();
      setFeedback({ kind: "success", message: successMessage });
      return true;
    } catch (error) {
      setFeedback({ kind: "error", message: getErrorMessage(error) });
      return false;
    } finally {
      // Também após erro: um 404 indica que a lista está desatualizada.
      await refresh();
    }
  };

  return {
    plants,
    readings,
    isLoading,
    loadError,
    feedback,
    reload,
    createPlant: (data) => mutate(() => createSolarPlant(data), MESSAGES.feedback.plantCreated),
    updatePlant: (id, data) =>
      mutate(() => updateSolarPlant(id, data), MESSAGES.feedback.plantUpdated),
    deletePlant: (id) => mutate(() => deleteSolarPlant(id), MESSAGES.feedback.plantDeleted),
    createReading: (data) =>
      mutate(() => createGenerationReading(data), MESSAGES.feedback.readingCreated),
    updateReading: (id, data) =>
      mutate(() => updateGenerationReading(id, data), MESSAGES.feedback.readingUpdated),
    deleteReading: (id) => mutate(() => deleteGenerationReading(id), MESSAGES.feedback.readingDeleted),
  };
}
