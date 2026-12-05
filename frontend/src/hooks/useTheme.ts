// frontend/src/hooks/useTheme.ts
/**
 * Hook que gerencia o tema claro/escuro da aplicação.
 *
 * @packageDocumentation
 */

import { useEffect, useState } from "react";

/** Temas disponíveis. */
export type Theme = "light" | "dark";

/** Retorno do hook {@link useTheme}. */
export interface UseThemeResult {
  /** Tema atualmente aplicado. */
  theme: Theme;
  /** Define o tema explicitamente. */
  setTheme: (theme: Theme) => void;
}

/** Chave usada para guardar a preferência no `localStorage`. */
const STORAGE_KEY = "theme";

/**
 * Lê a preferência salva, tolerando navegadores que bloqueiam o armazenamento.
 *
 * @returns O valor salvo ou `null`.
 */
function readStoredTheme(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Descobre o tema inicial: preferência salva ou, na falta dela,
 * a preferência do sistema operacional.
 *
 * @returns O tema a ser usado na primeira renderização.
 */
function getInitialTheme(): Theme {
  const stored = readStoredTheme();
  if (stored === "light" || stored === "dark") {
    return stored;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * Controla o tema da aplicação.
 *
 * @remarks
 * Grava o tema no atributo `data-theme` da tag `<html>` (que ativa as
 * variáveis CSS correspondentes) e persiste a escolha no `localStorage`.
 *
 * @returns O tema atual e a função para alterá-lo.
 */
export function useTheme(): UseThemeResult {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Sem armazenamento: o tema vale apenas para esta visita.
    }
  }, [theme]);

  return { theme, setTheme };
}
