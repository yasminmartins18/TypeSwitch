"use client";

import { memo } from "react";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

interface KeyboardProps {
  onLetter: (letter: string) => void;
  onBackspace: () => void;
  onEnter: () => void;
  onClear: () => void;
  disabled?: boolean;
  canSubmit: boolean;
}

export const Keyboard = memo(function Keyboard({
  onLetter,
  onBackspace,
  onEnter,
  onClear,
  disabled,
  canSubmit,
}: KeyboardProps) {
  return (
    <div className="keyboard" aria-label="Teclado virtual">
      {ROWS.map((row, rowIndex) => (
        <div className="keyboard__row" key={row}>
          {rowIndex === 2 && (
            <button
              type="button"
              className="key key--wide"
              onClick={onClear}
              disabled={disabled}
              aria-label="Limpar palavra"
            >
              limpar
            </button>
          )}
          {Array.from(row).map((letter) => (
            <button
              type="button"
              key={letter}
              className="key"
              onClick={() => onLetter(letter)}
              disabled={disabled}
              data-key={letter}
              aria-label={`Letra ${letter.toUpperCase()}`}
            >
              {letter.toUpperCase()}
            </button>
          ))}
          {rowIndex === 2 && (
            <button
              type="button"
              className="key key--wide key--action"
              onClick={onBackspace}
              disabled={disabled}
              aria-label="Apagar letra"
            >
              ⌫
            </button>
          )}
        </div>
      ))}
      <div className="keyboard__row keyboard__row--submit">
        <button
          type="button"
          className="button button--primary keyboard__enter"
          onClick={onEnter}
          disabled={disabled || !canSubmit}
          data-action="submit"
        >
          Confirmar palavra <span aria-hidden="true">↵</span>
        </button>
      </div>
    </div>
  );
});
