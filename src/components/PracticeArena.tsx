"use client";

import { useMemo, useState } from "react";
import type { Difficulty } from "@/core/graph/difficulty";
import { difficultyLabel } from "@/core/graph/difficulty";
import { dictionaryFor } from "@/core/dictionary/pt-br";
import { practiceForLetters } from "@/core/puzzle/catalog";
import { GameScreen } from "@/components/game/GameScreen";

type DifficultyFilter = "all" | Difficulty;

const DIFFICULTIES: { value: DifficultyFilter; label: string }[] = [
  { value: "all", label: "Qualquer" },
  { value: "easy", label: "Fácil" },
  { value: "normal", label: "Normal" },
  { value: "hard", label: "Difícil" },
];

const LETTERS = [4, 5, 6, 7] as const;

export function PracticeArena() {
  const [letters, setLetters] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("all");
  const [seed, setSeed] = useState(0);

  const pool = useMemo(
    () =>
      practiceForLetters(letters).filter(
        (puzzle) => difficulty === "all" || puzzle.difficulty === difficulty,
      ),
    [letters, difficulty],
  );

  const available = useMemo(() => {
    const map = new Map<number, number>();
    for (const value of LETTERS) map.set(value, practiceForLetters(value).length);
    return map;
  }, []);

  const puzzle = pool.length > 0 ? pool[Math.abs(seed) % pool.length]! : null;
  const board = puzzle?.boards[0];
  const dict = dictionaryFor(letters);

  return (
    <div>
      <section className="practice-picker" aria-labelledby="practice-title">
        <div>
          <p className="eyebrow">Infinite Switch</p>
          <h2 id="practice-title" className="section__title" style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>
            Treine no seu <em>tamanho.</em>
          </h2>
        </div>

        <div className="practice-picker__row">
          <span className="practice-picker__label">Número de letras</span>
          <div className="practice-options" role="radiogroup" aria-label="Número de letras">
            {LETTERS.map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={letters === value}
                className={`practice-option${letters === value ? " practice-option--active" : ""}`}
                onClick={() => {
                  setLetters(value);
                  setSeed(0);
                }}
              >
                <strong>{value}</strong>
                <span>{available.get(value) ?? 0} desafios</span>
              </button>
            ))}
          </div>
        </div>

        <div className="practice-picker__row">
          <span className="practice-picker__label">Dificuldade</span>
          <div className="segmented" role="radiogroup" aria-label="Dificuldade">
            {DIFFICULTIES.map((item) => (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={difficulty === item.value}
                className={`segmented__item${difficulty === item.value ? " segmented__item--active" : ""}`}
                onClick={() => {
                  setDifficulty(item.value);
                  setSeed(0);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {puzzle && board ? (
          <div className="practice-preview">
            <div>
              <span className="practice-picker__label">Desafio sorteado</span>
              <p className="practice-preview__words">
                {dict.display(board.start).toUpperCase()}
                <b aria-hidden="true">→</b>
                {dict.display(board.target).toUpperCase()}
              </p>
            </div>
            <div className="practice-preview__meta">
              <span className={`difficulty difficulty--${puzzle.difficulty}`}>
                {difficultyLabel(puzzle.difficulty)}
              </span>
              <span className="badge">{puzzle.optimalMoves} movimentos ótimos</span>
              <button
                type="button"
                className="button button--primary button--small"
                onClick={() => setSeed((value) => value + 1)}
              >
                Sortear outro
              </button>
            </div>
          </div>
        ) : (
          <p className="empty-state">
            Ainda não há treinos desse tamanho com essa dificuldade. Escolha
            “Qualquer” para ver todas as opções.
          </p>
        )}
      </section>

      <p className="board-tip" style={{ marginTop: 18 }}>
        Dicas liberadas · desfazer devolve movimentos · nenhum treino altera a
        sequência diária.
      </p>

      {puzzle && (
        <div className="game-frame">
          <GameScreen
            key={puzzle.id}
            puzzle={puzzle}
            official={false}
            onNext={() => setSeed((value) => value + 1)}
          />
        </div>
      )}
    </div>
  );
}
