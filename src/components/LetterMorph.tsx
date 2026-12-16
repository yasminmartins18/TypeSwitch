"use client";

import { useEffect, useState } from "react";

const SEQUENCE = ["CASA", "CAMA", "CANA", "CARA", "CARO", "CABO"];

export function LetterMorph() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((value) => (value + 1) % SEQUENCE.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [paused]);

  const word = SEQUENCE[index]!;
  const previous = SEQUENCE[(index + SEQUENCE.length - 1) % SEQUENCE.length]!;
  const changed = Array.from(word).findIndex(
    (letter, position) => letter !== previous[position],
  );
  const nextIndex = (index + 1) % SEQUENCE.length;
  const nextWord = SEQUENCE[nextIndex]!;
  const nextChanged = Array.from(nextWord).findIndex(
    (letter, position) => letter !== word[position],
  );

  return (
    <button
      type="button"
      className="letter-morph"
      onClick={() => setPaused((value) => !value)}
      aria-label={
        paused
          ? "Retomar animação de exemplo"
          : "Pausar animação de exemplo: uma letra muda a cada passo"
      }
      title={paused ? "Retomar" : "Pausar"}
    >
      <span className="letter-morph__ghost" aria-hidden="true">
        {previous}
      </span>
      <span className="letter-morph__word" aria-hidden="true">
        {Array.from(word).map((letter, position) => (
          <span
            key={`${position}-${letter}`}
            className={
              position === changed
                ? "letter-morph__letter letter-morph__letter--active"
                : position === nextChanged
                  ? "letter-morph__letter letter-morph__letter--next"
                  : "letter-morph__letter"
            }
          >
            {letter}
          </span>
        ))}
      </span>
      <span className="sr-only">{word}</span>
    </button>
  );
}
