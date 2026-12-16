"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Puzzle } from "@/core/engine/types";
import { dictionary } from "@/core/dictionary/pt-br";
import { formatDateShort, todayInSaoPaulo } from "@/core/time";
import { difficultyLabel } from "@/core/graph/difficulty";
import { getAttempts, type Attempt } from "@/lib/storage/db";
import { perfectOf } from "@/core/puzzle/catalog";

type Mode = "classic" | "double" | "perfect";

const MODE_LABEL: Record<Mode, string> = {
  classic: "Classic",
  double: "Double",
  perfect: "Perfect",
};

function monthKey(date: string): string {
  return date.slice(0, 7);
}

function monthLabel(key: string): string {
  const date = new Date(`${key}-01T12:00:00.000Z`);
  const label = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function linkFor(mode: Mode, date: string): string {
  if (mode === "classic") return `/jogar/${date}`;
  if (mode === "double") return `/double/${date}`;
  return `/perfect/${date}`;
}

export function ArchiveBrowser({
  classic,
  double,
  initialMode = "classic",
}: {
  classic: Puzzle[];
  double: Puzzle[];
  initialMode?: Mode;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [month, setMonth] = useState("all");
  const [query, setQuery] = useState("");
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const today = todayInSaoPaulo();

  useEffect(() => {
    let cancelled = false;
    getAttempts()
      .then((values) => {
        if (!cancelled) setAttempts(values);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const attemptsByPuzzle = useMemo(() => {
    const map = new Map<string, Attempt>();
    for (const attempt of attempts) {
      if (attempt.official) {
        map.set(attempt.puzzleId, attempt);
      } else if (!map.has(attempt.puzzleId)) {
        map.set(attempt.puzzleId, attempt);
      }
    }
    return map;
  }, [attempts]);

  const items = useMemo(() => {
    if (mode === "double") return double;
    if (mode === "perfect") return classic.map(perfectOf);
    return classic;
  }, [mode, classic, double]);

  const months = useMemo(() => {
    const keys = [...new Set(items.map((puzzle) => monthKey(puzzle.date!)))];
    return keys.sort().reverse();
  }, [items]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return items
      .filter((puzzle) => puzzle.date! <= today)
      .filter((puzzle) => month === "all" || monthKey(puzzle.date!) === month)
      .filter((puzzle) => {
        if (!normalized) return true;
        const text = puzzle.boards
          .flatMap((board) => [board.start, board.target])
          .join(" ");
        return (
          text.includes(normalized) ||
          String(puzzle.number).includes(normalized)
        );
      })
      .sort((a, b) => b.date!.localeCompare(a.date!));
  }, [items, month, query, today]);

  const resolved = useMemo(
    () =>
      filtered.filter((puzzle) => {
        const attempt = attemptsByPuzzle.get(puzzle.id);
        return attempt?.won;
      }).length,
    [filtered, attemptsByPuzzle],
  );

  // Agrupa por mês preservando a ordem decrescente.
  const groups = useMemo(() => {
    const map = new Map<string, Puzzle[]>();
    for (const puzzle of filtered) {
      const key = monthKey(puzzle.date!);
      const list = map.get(key);
      if (list) list.push(puzzle);
      else map.set(key, [puzzle]);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <div>
      <div className="archive-controls">
        <div className="segmented" role="tablist" aria-label="Modo do arquivo">
          {(["classic", "perfect", "double"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={mode === value}
              className={`segmented__item${mode === value ? " segmented__item--active" : ""}`}
              onClick={() => {
                setMode(value);
                setMonth("all");
              }}
            >
              {MODE_LABEL[value]}
            </button>
          ))}
        </div>
        <label className="field">
          <span className="sr-only">Buscar por palavra</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar palavra..."
          />
        </label>
        <label className="field">
          <span className="sr-only">Filtrar por mês</span>
          <select value={month} onChange={(event) => setMonth(event.target.value)}>
            <option value="all">Todos os meses</option>
            {months.map((key) => (
              <option key={key} value={key}>
                {monthLabel(key)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="archive-summary" aria-live="polite">
        {filtered.length} desafios · {resolved} resolvidos por você
      </p>

      {groups.length === 0 && (
        <p className="empty-state">Nenhum desafio encontrado com esses filtros.</p>
      )}

      {groups.map(([key, puzzles]) => (
        <section key={key} className="archive-group" aria-labelledby={`month-${key}`}>
          <div className="archive-group__heading">
            <h2 id={`month-${key}`}>{monthLabel(key)}</h2>
            <span>{puzzles.length} desafios</span>
          </div>
          <ol className="archive-list">
            {puzzles.map((puzzle) => {
              const attempt = attemptsByPuzzle.get(puzzle.id);
              const isToday = puzzle.date === today;
              return (
                <li key={puzzle.id} className="archive-row">
                  <Link href={linkFor(mode, puzzle.date!)} className="archive-row__link">
                    <span className="archive-row__date">
                      <strong>{puzzle.date!.slice(8, 10)}</strong>
                      <small>{formatDateShort(puzzle.date!)}</small>
                    </span>
                    <span className="archive-row__number">
                      #{String(puzzle.number).padStart(3, "0")}
                      {isToday && <em>hoje</em>}
                    </span>
                    <span className="archive-row__words">
                      {puzzle.boards.map((board, index) => (
                        <span key={index}>
                          {dictionary.display(board.start).toUpperCase()}
                          <b aria-hidden="true">→</b>
                          {dictionary.display(board.target).toUpperCase()}
                        </span>
                      ))}
                    </span>
                    <span className={`difficulty difficulty--${puzzle.difficulty}`}>
                      {difficultyLabel(puzzle.difficulty)}
                    </span>
                    <span className="archive-row__status">
                      {attempt?.won ? (
                        <span className="stars" aria-label={`${attempt.stars} estrelas`}>
                          {"★".repeat(attempt.stars)}
                          {"☆".repeat(3 - attempt.stars)}
                        </span>
                      ) : attempt ? (
                        <span className="status status--lost">tentado</span>
                      ) : (
                        <span className="status">abrir ↗</span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
