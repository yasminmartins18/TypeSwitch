import type { GameMode, GameState } from "@/core/engine/types";

const DB_NAME = "typeswitch";
const DB_VERSION = 1;

export type ServerStatus = "verified" | "pending" | "rejected" | "offline";

export interface Attempt {
  id: string;
  puzzleId: string;
  number: number;
  mode: GameMode;
  date?: string;
  letters: number;
  official: boolean;
  won: boolean;
  stars: 0 | 1 | 2 | 3;
  perfect: boolean;
  assisted: boolean;
  movesSpent: number;
  optimalMoves: number;
  moveLimit: number;
  hintsUsed: number;
  startedAt: number;
  finishedAt: number;
  durationMs: number;
  solution?: string[][];
  boards?: { words: string[]; target: string }[];
  serverStatus?: ServerStatus;
  serverMessage?: string;
}

export interface StoredSession {
  id: string;
  puzzleId: string;
  mode: GameMode;
  official: boolean;
  updatedAt: number;
  state: GameState;
}

export type ThemeSetting = "light" | "dark" | "system";

export interface Settings {
  theme?: ThemeSetting;
  sound?: boolean;
  reducedMotion?: boolean;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB indisponível neste ambiente."));
  }
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("attempts")) {
        const store = db.createObjectStore("attempts", { keyPath: "id" });
        store.createIndex("puzzleId", "puzzleId", { unique: false });
        store.createIndex("date", "date", { unique: false });
        store.createIndex("mode", "mode", { unique: false });
      }
      if (!db.objectStoreNames.contains("sessions")) {
        db.createObjectStore("sessions", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Falha ao abrir o banco."));
  });
  return dbPromise;
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("Falha na transação."));
    tx.onabort = () => reject(tx.error ?? new Error("Transação abortada."));
  });
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Falha na leitura."));
  });
}

export async function saveSession(session: StoredSession): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction("sessions", "readwrite");
  tx.objectStore("sessions").put(session);
  await txDone(tx);
}

export async function loadSession(id: string): Promise<StoredSession | null> {
  const db = await openDatabase();
  const tx = db.transaction("sessions", "readonly");
  const value = await requestResult(
    tx.objectStore("sessions").get(id) as IDBRequest<StoredSession | undefined>,
  );
  return value ?? null;
}

export async function deleteSession(id: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction("sessions", "readwrite");
  tx.objectStore("sessions").delete(id);
  await txDone(tx);
}

/**
 * Salva uma tentativa. A primeira tentativa oficial de um desafio é imutável:
 * recusamos sobrescrevê-la. Tentativas de treino/arquivo são sempre aceitas.
 */
export async function saveAttempt(attempt: Attempt): Promise<boolean> {
  const db = await openDatabase();
  if (attempt.official) {
    const existing = await getOfficialAttempt(attempt.puzzleId);
    if (existing) return false;
  }
  const tx = db.transaction("attempts", "readwrite");
  tx.objectStore("attempts").put(attempt);
  await txDone(tx);
  return true;
}

export async function getAttempts(): Promise<Attempt[]> {
  const db = await openDatabase();
  const tx = db.transaction("attempts", "readonly");
  const values = await requestResult(
    tx.objectStore("attempts").getAll() as IDBRequest<Attempt[]>,
  );
  return values.sort((a, b) => b.finishedAt - a.finishedAt);
}

export async function getOfficialAttempt(
  puzzleId: string,
): Promise<Attempt | null> {
  const attempts = await getAttempts();
  return (
    attempts.find((attempt) => attempt.puzzleId === puzzleId && attempt.official) ??
    null
  );
}

export async function getAttemptsForPuzzle(puzzleId: string): Promise<Attempt[]> {
  const attempts = await getAttempts();
  return attempts.filter((attempt) => attempt.puzzleId === puzzleId);
}

/** Atualiza somente o veredito do servidor, preservando o resultado original. */
export async function updateAttemptServerStatus(
  id: string,
  serverStatus: ServerStatus,
  serverMessage?: string,
): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction("attempts", "readwrite");
  const store = tx.objectStore("attempts");
  const current = await requestResult(
    store.get(id) as IDBRequest<Attempt | undefined>,
  );
  if (current) {
    store.put({ ...current, serverStatus, serverMessage });
  }
  await txDone(tx);
}

export interface ImportSummary {
  imported: number;
  skipped: number;
}

/**
 * Importa um backup exportado pelo TypeSwitch. Tentativas oficiais já
 * existentes nunca são sobrescritas; duplicatas são ignoradas.
 */
export async function importAllData(json: string): Promise<ImportSummary> {
  const parsed = JSON.parse(json) as { app?: string; attempts?: unknown };
  if (parsed.app !== "TypeSwitch" || !Array.isArray(parsed.attempts)) {
    throw new Error("Arquivo de backup inválido.");
  }
  const db = await openDatabase();
  const attempts = await getAttempts();
  const existing = new Set(attempts.map((attempt) => attempt.id));
  let imported = 0;
  let skipped = 0;
  for (const raw of parsed.attempts) {
    const attempt = raw as Attempt;
    if (
      typeof attempt?.id !== "string" ||
      typeof attempt.puzzleId !== "string" ||
      typeof attempt.finishedAt !== "number" ||
      typeof attempt.won !== "boolean"
    ) {
      skipped += 1;
      continue;
    }
    if (existing.has(attempt.id) || (attempt.official && attempts.some((item) => item.puzzleId === attempt.puzzleId && item.official))) {
      skipped += 1;
      continue;
    }
    const tx = db.transaction("attempts", "readwrite");
    tx.objectStore("attempts").put(attempt);
    await txDone(tx);
    existing.add(attempt.id);
    imported += 1;
  }
  return { imported, skipped };
}

export async function getSetting<K extends keyof Settings>(
  key: K,
): Promise<Settings[K] | undefined> {
  const db = await openDatabase();
  const tx = db.transaction("settings", "readonly");
  const value = await requestResult(
    tx.objectStore("settings").get(key) as IDBRequest<
      { key: K; value: Settings[K] } | undefined
    >,
  );
  return value?.value;
}

export async function setSetting<K extends keyof Settings>(
  key: K,
  value: Settings[K],
): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction("settings", "readwrite");
  tx.objectStore("settings").put({ key, value });
  await txDone(tx);
}

export async function getAllSettings(): Promise<Settings> {
  const db = await openDatabase();
  const tx = db.transaction("settings", "readonly");
  const values = await requestResult(
    tx.objectStore("settings").getAll() as IDBRequest<
      { key: keyof Settings; value: unknown }[]
    >,
  );
  const settings: Settings = {};
  for (const entry of values) {
    (settings as Record<string, unknown>)[entry.key] = entry.value;
  }
  return settings;
}

export async function exportAllData(): Promise<string> {
  const attempts = await getAttempts();
  const settings = await getAllSettings();
  return JSON.stringify(
    {
      app: "TypeSwitch",
      exportedAt: new Date().toISOString(),
      version: DB_VERSION,
      attempts,
      settings,
    },
    null,
    2,
  );
}

export async function clearAllData(): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(["attempts", "sessions", "settings"], "readwrite");
  tx.objectStore("attempts").clear();
  tx.objectStore("sessions").clear();
  tx.objectStore("settings").clear();
  await txDone(tx);
}

export function attemptFor(
  state: GameState,
  options: {
    stars: 0 | 1 | 2 | 3;
    perfect: boolean;
    official: boolean;
    solution?: string[][];
    serverStatus?: ServerStatus;
  },
): Attempt {
  return {
    id: `${state.puzzle.id}:${options.official ? "official" : "practice"}:${state.finishedAt ?? Date.now()}`,
    puzzleId: state.puzzle.id,
    number: state.puzzle.number,
    mode: state.puzzle.mode,
    date: state.puzzle.date,
    letters: state.puzzle.letters,
    official: options.official,
    won: state.status === "won",
    stars: options.stars,
    perfect: options.perfect,
    assisted: state.assisted,
    movesSpent: state.movesSpent,
    optimalMoves: state.puzzle.optimalMoves,
    moveLimit: state.puzzle.moveLimit,
    hintsUsed: state.hintsUsed,
    startedAt: state.startedAt,
    finishedAt: state.finishedAt ?? Date.now(),
    durationMs: Math.max(0, (state.finishedAt ?? Date.now()) - state.startedAt),
    solution: options.solution,
    serverStatus: options.serverStatus,
    boards: state.boards.map((board) => ({
      words: board.words,
      target: board.board.target,
    })),
  };
}
