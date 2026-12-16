import type { Attempt } from "@/lib/storage/db";
import { shiftDate, todayInSaoPaulo } from "@/core/time";
import type { GameMode } from "@/core/engine/types";

export interface ModeStats {
  played: number;
  won: number;
  perfect: number;
  assisted: number;
  averageMoves: number;
  averageEfficiency: number;
}

export interface Statistics {
  played: number;
  won: number;
  lost: number;
  winRate: number;
  perfectWins: number;
  assistedWins: number;
  averageMoves: number;
  averageEfficiency: number;
  currentStreak: number;
  maxStreak: number;
  stars: Record<"1" | "2" | "3", number>;
  byMode: Record<GameMode, ModeStats>;
  byLetters: Record<string, { played: number; won: number }>;
  archiveOpened: number;
  hintsUsed: number;
  totalTimeMs: number;
}

const MODES: GameMode[] = ["classic", "perfect", "double", "infinite"];

function emptyModeStats(): ModeStats {
  return {
    played: 0,
    won: 0,
    perfect: 0,
    assisted: 0,
    averageMoves: 0,
    averageEfficiency: 0,
  };
}

export function officialClassicWins(attempts: Attempt[]): Attempt[] {
  return attempts.filter(
    (attempt) =>
      attempt.official &&
      attempt.mode === "classic" &&
      attempt.won &&
      Boolean(attempt.date),
  );
}

export function computeStreaks(
  attempts: Attempt[],
  today = todayInSaoPaulo(),
): { current: number; max: number } {
  const dates = [
    ...new Set(officialClassicWins(attempts).map((attempt) => attempt.date!)),
  ].sort();

  let max = 0;
  let running = 0;
  let previous: string | null = null;
  for (const date of dates) {
    running = previous && shiftDate(previous, 1) === date ? running + 1 : 1;
    if (running > max) max = running;
    previous = date;
  }

  const set = new Set(dates);
  let cursor = set.has(today) ? today : shiftDate(today, -1);
  let current = 0;
  while (set.has(cursor)) {
    current += 1;
    cursor = shiftDate(cursor, -1);
  }
  return { current, max };
}

export function computeStats(
  attempts: Attempt[],
  today = todayInSaoPaulo(),
): Statistics {
  const played = attempts.length;
  const won = attempts.filter((attempt) => attempt.won).length;
  const streaks = computeStreaks(attempts, today);
  const stars: Record<"1" | "2" | "3", number> = { "1": 0, "2": 0, "3": 0 };
  const byMode = Object.fromEntries(
    MODES.map((mode) => [mode, emptyModeStats()]),
  ) as Record<GameMode, ModeStats>;
  const byLetters: Record<string, { played: number; won: number }> = {};
  const modeMoves: Record<string, { total: number; count: number; eff: number }> =
    {};
  let hintsUsed = 0;
  let totalTimeMs = 0;

  for (const attempt of attempts) {
    if (attempt.won && attempt.stars > 0) {
      stars[String(attempt.stars) as "1" | "2" | "3"] += 1;
    }
    const mode = byMode[attempt.mode];
    mode.played += 1;
    if (attempt.won) mode.won += 1;
    if (attempt.perfect) mode.perfect += 1;
    if (attempt.assisted) mode.assisted += 1;

    const moves = modeMoves[attempt.mode] ?? { total: 0, count: 0, eff: 0 };
    moves.total += attempt.movesSpent;
    moves.count += 1;
    moves.eff += attempt.won
      ? attempt.optimalMoves / Math.max(1, attempt.movesSpent)
      : 0;
    modeMoves[attempt.mode] = moves;

    const letters = byLetters[String(attempt.letters)] ?? { played: 0, won: 0 };
    letters.played += 1;
    if (attempt.won) letters.won += 1;
    byLetters[String(attempt.letters)] = letters;

    hintsUsed += attempt.hintsUsed;
    totalTimeMs += attempt.durationMs;
  }

  for (const mode of MODES) {
    const moves = modeMoves[mode];
    if (moves && moves.count > 0) {
      byMode[mode].averageMoves = moves.total / moves.count;
      byMode[mode].averageEfficiency = moves.eff / moves.count;
    }
  }

  const wonAttempts = attempts.filter((attempt) => attempt.won);
  const avgMoves =
    wonAttempts.length > 0
      ? wonAttempts.reduce((sum, attempt) => sum + attempt.movesSpent, 0) /
        wonAttempts.length
      : 0;
  const avgEfficiency =
    wonAttempts.length > 0
      ? wonAttempts.reduce(
          (sum, attempt) =>
            sum + attempt.optimalMoves / Math.max(1, attempt.movesSpent),
          0,
        ) / wonAttempts.length
      : 0;

  return {
    played,
    won,
    lost: played - won,
    winRate: played === 0 ? 0 : won / played,
    perfectWins: attempts.filter((attempt) => attempt.perfect).length,
    assistedWins: attempts.filter((attempt) => attempt.won && attempt.assisted)
      .length,
    averageMoves: avgMoves,
    averageEfficiency: avgEfficiency,
    currentStreak: streaks.current,
    maxStreak: streaks.max,
    stars,
    byMode,
    byLetters,
    archiveOpened: attempts.filter((attempt) => !attempt.official).length,
    hintsUsed,
    totalTimeMs,
  };
}

export function isOfficialAttemptForToday(
  attempts: Attempt[],
  puzzleId: string,
  today: string,
): Attempt | null {
  return (
    attempts.find(
      (attempt) =>
        attempt.puzzleId === puzzleId &&
        attempt.official &&
        attempt.date === today,
    ) ?? null
  );
}

export function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}
