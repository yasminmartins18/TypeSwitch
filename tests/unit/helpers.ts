import { Dictionary } from "@/core/dictionary/types";
import type { Puzzle } from "@/core/engine/types";

export function makeDictionary(
  words: readonly string[],
  options: {
    preferred?: readonly string[];
    puzzle?: readonly string[];
    frequency?: Record<string, number>;
  } = {},
): Dictionary {
  const preferred = options.preferred ?? words;
  return new Dictionary({
    version: "test@1.0.0/4",
    letters: words[0]?.length ?? 4,
    source: "test",
    license: "test",
    generatedAt: "2026-01-01T00:00:00Z",
    counts: {
      accepted: words.length,
      puzzle: (options.puzzle ?? words).length,
      preferred: preferred.length,
      ambiguous: 0,
      withFrequency: Object.keys(options.frequency ?? {}).length,
    },
    words: [...words],
    display: {},
    puzzle: [...(options.puzzle ?? words)],
    preferred: [...preferred],
    ambiguous: [],
    frequency: options.frequency ?? {},
  });
}

export function makePuzzle(overrides: Partial<Puzzle> = {}): Puzzle {
  return {
    id: "test-1",
    number: 1,
    mode: "classic",
    letters: 4,
    boards: [{ start: "cata", target: "cabo" }],
    moveLimit: 4,
    optimalMoves: 2,
    difficulty: "easy",
    dictionaryVersion: "test@1.0.0/4",
    rulesVersion: "1.0.0",
    ...overrides,
  };
}

export const LADDER_WORDS = [
  "cata",
  "caba",
  "cato",
  "cabo",
  "cava",
  "zebu",
  "zebo",
] as const;
