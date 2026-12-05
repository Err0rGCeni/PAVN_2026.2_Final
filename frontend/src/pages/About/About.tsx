// frontend/src/pages/About/About.tsx
/**
 * Página sobre a aplicação.
 *
 * @packageDocumentation
 */

import type { ReactElement } from "react";

/**
 * Descreve o projeto. O `<main>` já é fornecido pelo `App`.
 *
 * @returns O elemento da página.
 */
export function About(): ReactElement {
  return (
    <section>
      <h1>Sobre o Aplicativo</h1>
      <p>
        Monitoramento de geração solar: cadastro de instalações fotovoltaicas e
        registro da energia gerada diariamente por cada uma.
      </p>
      <p>Trabalho final de Programação Avançada 2026.2 — IFCE, Campus Fortaleza.</p>
    </section>
  );
}
