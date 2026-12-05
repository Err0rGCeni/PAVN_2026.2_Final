// frontend/src/components/SolarCRUD/SolarCRUD.tsx
/**
 * Painel de operações CRUD para instalações solares e leituras.
 *
 * @packageDocumentation
 */

import { useState, type ReactElement } from "react";

import type {
  EntityType,
  GenerationReading,
  GenerationReadingCreate,
  GenerationReadingUpdate,
  SolarPlant,
  SolarPlantCreate,
  SolarPlantUpdate,
} from "../../types/solar";
import { MESSAGES } from "../../constants/messages";
import { SolarCreate } from "./SolarCreate";
import { SolarDelete } from "./SolarDelete";
import { SolarRead } from "./SolarRead";
import { SolarUpdate } from "./SolarUpdate";
import styles from "./SolarCRUD.module.css";

/** Operação selecionada no painel. */
type CrudOperation = "create" | "read" | "update" | "delete";

/** Abas de entidade. */
const ENTITIES: ReadonlyArray<{ value: EntityType; label: string }> = [
  { value: "plant", label: "Instalação" },
  { value: "reading", label: "Leitura" },
];

/** Abas de operação. */
const OPERATIONS: ReadonlyArray<{ value: CrudOperation; label: string }> = [
  { value: "create", label: "Criar" },
  { value: "read", label: "Consultar" },
  { value: "update", label: "Atualizar" },
  { value: "delete", label: "Deletar" },
];

/** Propriedades de {@link SolarCRUD}. */
interface SolarCRUDProps {
  /** Instalações carregadas da API. */
  plants: SolarPlant[];
  /** Leituras carregadas da API. */
  readings: GenerationReading[];
  /** Cadastra uma instalação; resolve `true` em caso de sucesso. */
  onCreatePlant: (data: SolarPlantCreate) => Promise<boolean>;
  /** Atualiza uma instalação; resolve `true` em caso de sucesso. */
  onUpdatePlant: (id: number, data: SolarPlantUpdate) => Promise<boolean>;
  /** Exclui uma instalação; resolve `true` em caso de sucesso. */
  onDeletePlant: (id: number) => Promise<boolean>;
  /** Registra uma leitura; resolve `true` em caso de sucesso. */
  onCreateReading: (data: GenerationReadingCreate) => Promise<boolean>;
  /** Atualiza uma leitura; resolve `true` em caso de sucesso. */
  onUpdateReading: (id: number, data: GenerationReadingUpdate) => Promise<boolean>;
  /** Exclui uma leitura; resolve `true` em caso de sucesso. */
  onDeleteReading: (id: number) => Promise<boolean>;
}

/**
 * Alterna entre os formulários de cada operação e entidade.
 *
 * @param props - Dados atuais e funções que os modificam.
 * @returns O painel.
 */
export function SolarCRUD({
  plants,
  readings,
  onCreatePlant,
  onUpdatePlant,
  onDeletePlant,
  onCreateReading,
  onUpdateReading,
  onDeleteReading,
}: SolarCRUDProps): ReactElement {
  const [entity, setEntity] = useState<EntityType>("plant");
  const [operation, setOperation] = useState<CrudOperation>("create");

  const activeClass = (value: CrudOperation): string =>
    value === "delete" ? styles.tabDanger : styles.tabActive;

  // Mudar a `key` recria o formulário: um ID digitado para uma instalação
  // não é reaproveitado como ID de leitura.
  const formKey = `${operation}-${entity}`;

  return (
    <section className={styles.crud} aria-label={MESSAGES.crud.panelAriaLabel}>
      <header className={styles.header}>
        <h2 className={styles.title}>{MESSAGES.crud.title}</h2>

        <div className={styles.controls}>
          <div className={styles.tabGroup} role="group" aria-label={MESSAGES.crud.entityGroupAriaLabel}>
            {ENTITIES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                className={entity === value ? styles.tabActive : styles.tab}
                aria-pressed={entity === value}
                onClick={() => setEntity(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className={styles.tabGroup} role="group" aria-label={MESSAGES.crud.operationGroupAriaLabel}>
            {OPERATIONS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                className={operation === value ? activeClass(value) : styles.tab}
                aria-pressed={operation === value}
                onClick={() => setOperation(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {operation === "create" && (
        <SolarCreate
          key={formKey}
          entity={entity}
          plants={plants}
          readings={readings}
          onCreatePlant={onCreatePlant}
          onCreateReading={onCreateReading}
        />
      )}

      {operation === "read" && (
        <SolarRead key={formKey} entity={entity} />
      )}

      {operation === "update" && (
        <SolarUpdate
          key={formKey}
          entity={entity}
          plants={plants}
          readings={readings}
          onUpdatePlant={onUpdatePlant}
          onUpdateReading={onUpdateReading}
        />
      )}

      {operation === "delete" && (
        <SolarDelete
          key={formKey}
          entity={entity}
          plants={plants}
          readings={readings}
          onDeletePlant={onDeletePlant}
          onDeleteReading={onDeleteReading}
        />
      )}
    </section>
  );
}
