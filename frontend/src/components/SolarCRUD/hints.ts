// frontend/src/components/SolarCRUD/hints.ts
/**
 * Estilo das mensagens de ajuda dos campos.
 *
 * @packageDocumentation
 */

import styles from "./SolarCRUD.module.css";

/**
 * Escolhe a classe CSS da dica conforme o preenchimento.
 *
 * @param rawValue - Texto digitado no campo.
 * @param isValid - Resultado da validação.
 * @returns Classe neutra (vazio), de sucesso ou de erro.
 */
export function getHintClass(rawValue: string, isValid: boolean): string {
  if (rawValue === "") return styles.fieldHint;
  return isValid ? styles.hintSuccess : styles.hintDanger;
}
