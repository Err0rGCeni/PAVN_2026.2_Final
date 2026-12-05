// frontend/src/hooks/useSolarRadiation.ts
/**
 * Hook que consulta a radiação solar de uma instalação.
 *
 * @packageDocumentation
 */

import { useEffect, useState } from "react";

import { getErrorMessage } from "../services/http";
import { getSolarRadiation } from "../services/solarRadiation";
import type { SolarPlant } from "../types/solar";
import type { SolarRadiation } from "../types/radiation";

/** Resposta guardada junto com a consulta que a gerou. */
interface QueryResult {
  /** Identifica a consulta. */
  key: string;
  /** Dados recebidos; `null` em caso de erro. */
  radiation: SolarRadiation | null;
  /** Mensagem de erro; `null` se deu certo. */
  error: string | null;
}

/** Retorno do hook {@link useSolarRadiation}. */
export interface UseSolarRadiationResult {
  /** Radiação da consulta atual; `null` enquanto não houver. */
  radiation: SolarRadiation | null;
  /** Falha da consulta atual; `null` se não houver. */
  error: string | null;
  /** `true` enquanto a resposta atual não chega. */
  isLoading: boolean;
  /** Repete a consulta. */
  retry: () => void;
}

/**
 * Consulta a radiação quando muda a instalação, suas coordenadas ou o período.
 *
 * @remarks
 * O carregamento é derivado: se a chave da resposta guardada difere da
 * consulta atual, ainda estamos esperando. Respostas antigas são ignoradas.
 *
 * @param plant - Instalação selecionada, se houver.
 * @param pastDays - Dias anteriores a hoje.
 * @returns Dados, estado e ação de nova tentativa.
 */
export function useSolarRadiation(
  plant: SolarPlant | undefined,
  pastDays: number,
): UseSolarRadiationResult {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<QueryResult | null>(null);

  const plantId = plant?.id;
  const key = plant
    ? [plant.id, plant.latitude, plant.longitude, pastDays, attempt].join("|")
    : "";

  useEffect(() => {
    if (plantId === undefined) return;
    let cancelled = false;

    getSolarRadiation(plantId, pastDays).then(
      (radiation) => {
        if (!cancelled) setResult({ key, radiation, error: null });
      },
      (error: unknown) => {
        if (!cancelled) {
          setResult({ key, radiation: null, error: getErrorMessage(error) });
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [key, plantId, pastDays]);

  const current = result?.key === key ? result : null;

  return {
    radiation: current?.radiation ?? null,
    error: current?.error ?? null,
    isLoading: plant !== undefined && current === null,
    retry: () => setAttempt((value) => value + 1),
  };
}
