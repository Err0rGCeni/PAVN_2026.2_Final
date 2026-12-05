// frontend/src/hooks/useApiHealth.ts
/**
 * Hook que acompanha, periodicamente, se a API está online.
 *
 * @packageDocumentation
 */

import { useEffect, useState } from "react";

import { checkApiHealth } from "../services/health";
import type { ApiStatus } from "../types/health";

/** Intervalo padrão entre verificações, em milissegundos. */
const DEFAULT_INTERVAL_MS = 20_000;

/**
 * Verifica a API ao montar o componente e repete a cada `intervalMs`.
 *
 * @remarks
 * O temporizador é cancelado quando o componente é desmontado, e
 * respostas que chegam depois disso são ignoradas.
 *
 * @param intervalMs - Intervalo entre verificações, em milissegundos.
 * @returns Estado atual da conexão com a API.
 *
 * @example
 * ```tsx
 * const status = useApiHealth(5_000); // "checking" | "online" | "offline"
 * ```
 */
export function useApiHealth(intervalMs: number = DEFAULT_INTERVAL_MS): ApiStatus {
  const [status, setStatus] = useState<ApiStatus>("checking");

  useEffect(() => {
    let cancelled = false;

    async function check(): Promise<void> {
      const online = await checkApiHealth();
      if (!cancelled) {
        setStatus(online ? "online" : "offline");
      }
    }

    void check();
    const timerId = setInterval(() => void check(), intervalMs);

    return () => {
      cancelled = true;
      clearInterval(timerId);
    };
  }, [intervalMs]);

  return status;
}
