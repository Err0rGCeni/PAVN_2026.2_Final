// frontend/src/App.tsx
/**
 * Componente raiz da aplicação.
 *
 * @packageDocumentation
 */

import { useState, type ReactElement } from "react";

import { ApiStatus } from "./components/ApiStatus";
import { ToggleSwitch } from "./components/ToggleSwitch";
import { useTheme } from "./hooks/useTheme";
import { Home } from "./pages/Home";
import { Analysis } from "./pages/Analysis";
import { About } from "./pages/About";

import styles from "./App.module.css";

/** Páginas disponíveis na navegação. */
type Page = "home" | "analysis" | "about";

/** Itens do menu, na ordem de exibição. */
const NAV_ITEMS: ReadonlyArray<{ page: Page; label: string }> = [
  { page: "home", label: "Início" },
  { page: "analysis", label: "Análise" },
  { page: "about", label: "Sobre" },
];

/**
 * Raiz da aplicação. Gerencia o tema, a navegação e a página exibida.
 *
 * @returns O elemento raiz.
 */
function App(): ReactElement {
  const { theme, setTheme } = useTheme();
  const [currentPage, setCurrentPage] = useState<Page>("home");

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <ToggleSwitch
          label={theme === "dark" ? "Tema escuro" : "Tema claro"}
          checked={theme === "dark"}
          onChange={(checked) => setTheme(checked ? "dark" : "light")}
        />
        <ApiStatus />
      </header>

      <nav className={styles.nav} aria-label="Navegação principal">
        {NAV_ITEMS.map(({ page, label }) => (
          <button
            key={page}
            type="button"
            className={currentPage === page ? styles.active : styles.navButton}
            aria-current={currentPage === page ? "page" : undefined}
            onClick={() => setCurrentPage(page)}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className={styles.main}>
        {currentPage === "home" && <Home />}
        {currentPage === "analysis" && <Analysis />}
        {currentPage === "about" && <About />}
      </main>
    </div>
  );
}

export default App;
