// frontend/src/components/ToggleSwitch/ToggleSwitch.tsx
/**
 * Componente de interruptor (switch) acessível e controlado.
 *
 * @packageDocumentation
 */

import type { ReactElement } from "react";

import styles from "./ToggleSwitch.module.css";

/** Propriedades do componente {@link ToggleSwitch}. */
export interface ToggleSwitchProps {
  /** Texto exibido abaixo do interruptor. */
  label: string;
  /** Estado atual: `true` para ligado, `false` para desligado. */
  checked: boolean;
  /** Chamado com o novo estado quando o usuário alterna. */
  onChange: (checked: boolean) => void;
}

/**
 * Interruptor liga/desliga (componente controlado pelo pai).
 *
 * @remarks
 * O `<input type="checkbox" role="switch">` fica escondido visualmente,
 * mantendo o suporte a teclado e a leitores de tela.
 *
 * @param props - Propriedades do componente.
 * @returns O elemento do interruptor.
 *
 * @example
 * ```tsx
 * <ToggleSwitch label="Ativo" checked={enabled} onChange={setEnabled} />
 * ```
 */
export function ToggleSwitch({
  label,
  checked,
  onChange,
}: ToggleSwitchProps): ReactElement {
  return (
    <label className={styles.container}>
      <input
        type="checkbox"
        role="switch"
        className={styles.input}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
      <span>{label}</span>
    </label>
  );
}
