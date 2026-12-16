import type { GameState } from "@/core/engine/types";
import type { ServerStatus } from "@/lib/storage/db";

export interface RemoteValidation {
  status: ServerStatus;
  message: string;
  stars?: number;
  perfect?: boolean;
}

interface ValidateResponse {
  data?: {
    valid: boolean;
    reason?: string;
    stars: number;
    perfect: boolean;
    status: string;
  };
  error?: { code: string; message: string };
}

/**
 * Reenvia o histórico oficial para o servidor reproduzir a partida.
 * O servidor não devolve o caminho ótimo nem qualquer solução.
 */
export async function validateAttemptRemotely(
  state: GameState,
  timeoutMs = 4000,
): Promise<RemoteValidation> {
  const actions = state.history.map((entry) => ({
    kind: entry.kind,
    boardIndex: entry.boardIndex,
    word: entry.to,
    at: entry.at,
  }));
  if (actions.length === 0) {
    return { status: "offline", message: "Nada para validar." };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch("/api/validate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        puzzleId: state.puzzle.id,
        hintsUsed: state.hintsUsed,
        actions,
      }),
      signal: controller.signal,
    });
    const payload = (await response.json()) as ValidateResponse;
    if (!response.ok || !payload.data) {
      return {
        status: "offline",
        message: payload.error?.message ?? "Validação indisponível.",
      };
    }
    if (!payload.data.valid) {
      return {
        status: "rejected",
        message: payload.data.reason ?? "O servidor não reconheceu esta partida.",
      };
    }
    return {
      status: "verified",
      message: "Partida reproduzida e validada no servidor.",
      stars: payload.data.stars,
      perfect: payload.data.perfect,
    };
  } catch {
    return {
      status: "offline",
      message: "Sem conexão com o servidor: resultado guardado localmente.",
    };
  } finally {
    clearTimeout(timer);
  }
}
