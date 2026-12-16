"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameState, Puzzle } from "@/core/engine/types";
import { MOVE_ERROR_MESSAGES } from "@/core/engine/types";
import {
  applyMove,
  createGame,
  currentWord,
  finishGame,
  movesRemaining,
  recordHint,
  selectBoard as selectBoardState,
  undoMove,
} from "@/core/engine/session";
import { calculateScore, type ScoreResult } from "@/core/engine/scoring";
import {
  getHint as computeHint,
  revealSolution,
  type Hint,
  type HintType,
} from "@/core/engine/hints";
import { dictionaryFor } from "@/core/dictionary/pt-br";
import { normalizeWord } from "@/core/dictionary/normalize";
import {
  attemptFor,
  deleteSession,
  getOfficialAttempt,
  loadSession,
  saveAttempt,
  saveSession,
  updateAttemptServerStatus,
  type Attempt,
} from "@/lib/storage/db";
import { validateAttemptRemotely } from "@/lib/serverValidation";
import { usePreferences } from "@/components/ThemeProvider";
import {
  playHint,
  playInvalid,
  playLose,
  playMove,
  playWin,
  unlockAudio,
} from "@/lib/sound";

export interface GameMessage {
  text: string;
  tone: "error" | "info" | "success";
}

export interface UseGameOptions {
  puzzle: Puzzle;
  official: boolean;
}

export interface GameController {
  state: GameState | null;
  draft: string[];
  selected: number;
  message: GameMessage | null;
  hint: Hint | null;
  result: ScoreResult | null;
  completed: Attempt | null;
  revealed: string[] | null;
  loading: boolean;
  locked: boolean;
  replay: boolean;
  typingLocked: boolean;
  movesLeft: number;
  submit: () => void;
  setLetter: (letter: string) => void;
  clearLetter: () => void;
  clearAll: () => void;
  selectPosition: (index: number) => void;
  selectBoard: (index: number) => void;
  undo: () => void;
  useHint: (type: HintType) => void;
  dismissHint: () => void;
  reveal: () => void;
  replayPuzzle: () => void;
  abandon: () => void;
  dismissMessage: () => void;
}

function sessionId(puzzleId: string, official: boolean): string {
  return `${puzzleId}:${official ? "official" : "practice"}`;
}

export function useGame({ puzzle, official }: UseGameOptions): GameController {
  const { sound } = usePreferences();
  const dictionary = dictionaryFor(puzzle.letters);

  const [state, setState] = useState<GameState | null>(null);
  const [draft, setDraft] = useState<string[]>(() =>
    Array.from({ length: puzzle.letters }, () => ""),
  );
  const [selected, setSelected] = useState(0);
  const [message, setMessage] = useState<GameMessage | null>(null);
  const [hint, setHint] = useState<Hint | null>(null);
  const [completed, setCompleted] = useState<Attempt | null>(null);
  const [revealed, setRevealed] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [replay, setReplay] = useState(false);
  const finalized = useRef(false);

  const effectiveOfficial = official && !replay;

  const resetDraft = useCallback(
    (game: GameState) => {
      const word = currentWord(game);
      setDraft(
        Array.from({ length: game.puzzle.letters }, (_, index) => word[index] ?? ""),
      );
      setSelected(0);
    },
    [],
  );

  const finalize = useCallback(
    async (game: GameState) => {
      if (finalized.current) return;
      finalized.current = true;
      const score = calculateScore(game);
      const attempt = attemptFor(game, {
        stars: score.stars,
        perfect: score.perfect,
        official: effectiveOfficial,
        serverStatus: effectiveOfficial ? "pending" : undefined,
      });
      try {
        const accepted = await saveAttempt(attempt);
        if (accepted) {
          setCompleted(attempt);
        } else {
          const existing = await getOfficialAttempt(game.puzzle.id);
          setCompleted(existing ?? attempt);
        }
        await deleteSession(sessionId(game.puzzle.id, effectiveOfficial));
      } catch {
        setCompleted(attempt);
      }
      if (sound) {
        if (game.status === "won") playWin();
        else if (game.status === "lost") playLose();
      }

      // A validação remota é oportunista: offline-first, o resultado local
      // continua válido. Quando o servidor responde, o veredito é anexado.
      if (effectiveOfficial && game.status !== "abandoned") {
        void validateAttemptRemotely(game).then(async (result) => {
          if (result.status === "offline") return;
          await updateAttemptServerStatus(
            attempt.id,
            result.status,
            result.message,
          ).catch(() => undefined);
          setCompleted((current) =>
            current && current.id === attempt.id
              ? {
                  ...current,
                  serverStatus: result.status,
                  serverMessage: result.message,
                }
              : current,
          );
        });
      }
    },
    [effectiveOfficial, sound],
  );

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      setLoading(true);
      finalized.current = false;
      setCompleted(null);
      setLocked(false);
      setRevealed(null);
      setHint(null);
      setMessage(null);
      if (!official) setReplay(false);
      try {
        if (official) {
          const existing = await getOfficialAttempt(puzzle.id);
          if (cancelled) return;
          if (existing) {
            setLocked(true);
            setCompleted(existing);
            setLoading(false);
            return;
          }
        }
        const stored = await loadSession(sessionId(puzzle.id, official));
        if (cancelled) return;
        if (stored && stored.puzzleId === puzzle.id && stored.state.status === "active") {
          setState(stored.state);
          resetDraft(stored.state);
          setLoading(false);
          return;
        }
        const fresh = createGame(puzzle);
        setState(fresh);
        resetDraft(fresh);
        setLoading(false);
      } catch {
        const fresh = createGame(puzzle);
        if (!cancelled) {
          setState(fresh);
          resetDraft(fresh);
          setMessage({
            text: "Sem acesso ao armazenamento local: o progresso não será salvo.",
            tone: "info",
          });
          setLoading(false);
        }
      }
    }
    void boot();
    return () => {
      cancelled = true;
    };
    // O desafio é imutável durante a partida; recarregar só em troca de id/modo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle.id, puzzle.mode, official, resetDraft]);

  useEffect(() => {
    if (!state || state.status !== "active" || locked) return;
    const game = state;
    void saveSession({
      id: sessionId(game.puzzle.id, effectiveOfficial),
      puzzleId: game.puzzle.id,
      mode: game.puzzle.mode,
      official: effectiveOfficial,
      updatedAt: Date.now(),
      state: game,
    }).catch(() => undefined);
  }, [state, effectiveOfficial, locked]);

  const current = state ? currentWord(state) : "";
  const typingLocked =
    loading || locked || !state || state.status !== "active" || completed !== null;

  const submit = useCallback(() => {
    if (!state || typingLocked) return;
    unlockAudio();
    const word = draft.join("");
    if (draft.length !== state.puzzle.letters || draft.some((letter) => letter === "")) {
      setMessage({ text: "Preencha todas as letras antes de confirmar.", tone: "error" });
      if (sound) playInvalid();
      return;
    }
    if (normalizeWord(word) === current) {
      setMessage({ text: MOVE_ERROR_MESSAGES.SAME_WORD, tone: "error" });
      if (sound) playInvalid();
      return;
    }
    const result = applyMove(state, word, dictionary);
    if (!result.ok) {
      setMessage({
        text:
          result.validation?.ok === false
            ? result.validation.message
            : MOVE_ERROR_MESSAGES.INVALID_BOARD,
        tone: "error",
      });
      if (sound) playInvalid();
      return;
    }
    if (sound) playMove();
    setState(result.state);
    resetDraft(result.state);
    setHint(null);
    setMessage(null);
    if (result.state.status !== "active") void finalize(result.state);
  }, [state, typingLocked, draft, current, sound, dictionary, resetDraft, finalize]);

  const setLetter = useCallback(
    (letter: string) => {
      if (typingLocked) return;
      const clean = letter.toLowerCase().replace(/[^a-z]/g, "").slice(-1);
      if (!clean) return;
      unlockAudio();
      setDraft((previous) => {
        const next = [...previous];
        next[selected] = clean;
        return next;
      });
      setSelected((index) => Math.min(state!.puzzle.letters - 1, index + 1));
      setMessage(null);
    },
    [typingLocked, selected, state],
  );

  const clearLetter = useCallback(() => {
    if (typingLocked) return;
    setDraft((previous) => {
      const next = [...previous];
      if (next[selected]) {
        next[selected] = "";
        return next;
      }
      const fallback = Math.max(0, selected - 1);
      next[fallback] = "";
      return next;
    });
    setSelected((index) => Math.max(0, index - 1));
  }, [typingLocked, selected]);

  const clearAll = useCallback(() => {
    if (typingLocked || !state) return;
    setDraft(Array.from({ length: state.puzzle.letters }, () => ""));
    setSelected(0);
  }, [typingLocked, state]);

  const selectPosition = useCallback(
    (index: number) => {
      if (typingLocked || !state) return;
      setSelected(Math.max(0, Math.min(state.puzzle.letters - 1, index)));
    },
    [typingLocked, state],
  );

  const selectBoard = useCallback(
    (index: number) => {
      if (!state || state.status !== "active") return;
      if (index === state.currentBoard) return;
      const next = selectBoardState(state, index);
      setState(next);
      resetDraft(next);
      setHint(null);
      setMessage(null);
    },
    [state, resetDraft],
  );

  const undo = useCallback(() => {
    if (!state || typingLocked) return;
    const result = undoMove(state);
    if (!result.ok) {
      setMessage({ text: MOVE_ERROR_MESSAGES.NOTHING_TO_UNDO, tone: "error" });
      return;
    }
    setMessage({
      text:
        state.puzzle.mode === "infinite"
          ? "Jogada desfeita."
          : "Jogada desfeita. O movimento continua consumido.",
      tone: "info",
    });
    setState(result.state);
    resetDraft(result.state);
    setHint(null);
  }, [state, typingLocked, resetDraft]);

  const useHint = useCallback(
    (type: HintType) => {
      if (!state || typingLocked) return;
      const value = computeHint(state, dictionary, type);
      setHint(value);
      if (value.kind !== "disabled") {
        setState(recordHint(state));
      if (sound) playHint();
      }
    },
    [state, typingLocked, dictionary, sound],
  );

  const dismissHint = useCallback(() => setHint(null), []);
  const dismissMessage = useCallback(() => setMessage(null), []);

  const reveal = useCallback(() => {
    if (!state) return;
    setRevealed(revealSolution(state, dictionary));
  }, [state, dictionary]);

  const replayPuzzle = useCallback(() => {
    finalized.current = false;
    const practicePuzzle: Puzzle = {
      ...puzzle,
      id: `replay-${puzzle.id}`,
      mode: "infinite",
      moveLimit: puzzle.optimalMoves + 4,
    };
    setReplay(true);
    setLocked(false);
    setCompleted(null);
    setRevealed(null);
    setHint(null);
    setMessage({
      text: "Modo treino: dicas liberadas e desfazer devolve movimentos.",
      tone: "info",
    });
    const fresh = createGame(practicePuzzle);
    setState(fresh);
    resetDraft(fresh);
  }, [puzzle, resetDraft]);

  const abandon = useCallback(() => {
    if (!state || typingLocked) return;
    if (
      typeof window !== "undefined" &&
      !window.confirm("Desistir deste desafio? A solução poderá ser revelada.")
    ) {
      return;
    }
    const finished = finishGame(state);
    setState(finished);
    void finalize(finished);
  }, [state, typingLocked, finalize]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (/^[a-zA-Z]$/.test(event.key)) {
        event.preventDefault();
        setLetter(event.key);
      } else if (event.key === "Backspace") {
        event.preventDefault();
        clearLetter();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSelected((index) => Math.max(0, index - 1));
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setSelected((index) =>
          Math.min((state?.puzzle.letters ?? 5) - 1, index + 1),
        );
      } else if (event.key === "Enter") {
        event.preventDefault();
        submit();
      } else if (event.key === "Escape") {
        setHint(null);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [setLetter, clearLetter, submit, state?.puzzle.letters]);

  return {
    state,
    draft,
    selected,
    message,
    hint,
    result: state ? calculateScore(state) : null,
    completed,
    revealed,
    loading,
    locked,
    replay,
    typingLocked,
    movesLeft: state ? movesRemaining(state) : 0,
    submit,
    setLetter,
    clearLetter,
    clearAll,
    selectPosition,
    selectBoard,
    undo,
    useHint,
    dismissHint,
    reveal,
    replayPuzzle,
    abandon,
    dismissMessage,
  };
}
