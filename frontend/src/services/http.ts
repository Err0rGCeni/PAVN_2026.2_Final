// frontend/src/services/http.ts
/**
 * Cliente HTTP mínimo sobre o `fetch`, com erros padronizados.
 *
 * @packageDocumentation
 */

import { MESSAGES } from "../constants/messages";
import { API_URL } from "./api";

/** Tempo máximo de espera por resposta, em milissegundos. */
const REQUEST_TIMEOUT_MS = 10_000;

/** Falha ao falar com a API, com mensagem pronta para exibição. */
export class ApiError extends Error {
  /** Código HTTP, ou `0` quando não houve resposta. */
  readonly status: number;

  /**
   * @param status - Código HTTP, ou `0` sem resposta.
   * @param message - Texto para o usuário.
   */
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * Traduz um erro capturado em texto exibível.
 *
 * @param error - Valor capturado em um `catch`.
 * @returns Uma mensagem para exibir ao usuário.
 */
export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : MESSAGES.errors.unexpected;
}

/** Opções aceitas por {@link request}. */
export interface RequestOptions {
  /**
   * Método HTTP.
   * @defaultValue `"GET"`
   */
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  /** Objeto enviado como JSON. */
  body?: object;
  /** Tempo limite em milissegundos. */
  timeoutMs?: number;
}

/** Item da lista de erros de validação (422) do FastAPI. */
interface ValidationIssue {
  /** Caminho até o campo inválido. */
  loc: Array<string | number>;
  /** Descrição do erro. */
  msg: string;
}

/**
 * Extrai a mensagem do campo `detail`, que o FastAPI envia como texto
 * (`HTTPException`) ou como lista (erros de validação).
 *
 * @param response - Resposta com status de erro.
 * @returns A mensagem para o usuário.
 */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const { detail } = (await response.json()) as { detail?: unknown };
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return (detail as ValidationIssue[])
        .map((issue) => `${issue.loc.at(-1)}: ${issue.msg}`)
        .join("; ");
    }
  } catch {
    // Corpo vazio ou não JSON: usa a mensagem genérica.
  }
  return MESSAGES.errors.apiStatus(response.status);
}

/**
 * Faz uma requisição à API.
 *
 * @remarks
 * O tipo `T` é uma promessa ao compilador: a resposta não é validada em
 * tempo de execução.
 *
 * @typeParam T - Formato esperado da resposta.
 * @param path - Caminho iniciado por `/`.
 * @param options - Método e corpo.
 * @returns O JSON da resposta, ou `undefined` em respostas 204.
 * @throws {@link ApiError} Em falha de rede, tempo esgotado ou status de erro.
 */
export async function request<T>(
  path: string,
  { method = "GET", body, timeoutMs = REQUEST_TIMEOUT_MS }: RequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new ApiError(0, MESSAGES.errors.network);
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

/** Máximo de itens por página aceito pelo backend. */
const PAGE_SIZE = 100;

/**
 * Percorre a paginação (`offset`, `limit`) até trazer todos os itens.
 *
 * @typeParam T - Formato de cada item.
 * @param path - Rota de listagem, sem query string.
 * @returns Todos os registros.
 * @throws {@link ApiError} Se alguma página falhar.
 */
export async function requestAll<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  for (;;) {
    const page = await request<T[]>(`${path}?offset=${items.length}&limit=${PAGE_SIZE}`);
    items.push(...page);
    if (page.length < PAGE_SIZE) return items;
  }
}
