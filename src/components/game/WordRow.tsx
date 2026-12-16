"use client";

import { dictionary } from "@/core/dictionary/pt-br";

interface WordRowProps {
  word: string;
  target: string;
  letters: number;
  variant?: "current" | "target" | "draft";
  selected?: number;
  interactive?: boolean;
  onSelect?: (index: number) => void;
  ariaLabel: string;
}

export function WordRow({
  word,
  target,
  letters,
  variant = "current",
  selected,
  interactive = false,
  onSelect,
  ariaLabel,
}: WordRowProps) {
  const chars = Array.from({ length: letters }, (_, index) => word[index] ?? "");
  return (
    <div
      className={`word-row word-row--${variant}`}
      role="group"
      aria-label={ariaLabel}
    >
      {chars.map((char, index) => {
        const display =
          variant === "target"
            ? dictionary.display(target[index] ?? "").toUpperCase()
            : char
              ? dictionary.display(char).toUpperCase()
              : "";
        const sameAsTarget = char !== "" && char === target[index];
        const isSelected = interactive && selected === index;
        const Component = interactive ? "button" : "span";
        return (
          <Component
            key={index}
            type={interactive ? "button" : undefined}
            className={[
              "tile",
              isSelected ? "tile--selected" : "",
              sameAsTarget ? "tile--match" : "",
              !char ? "tile--empty" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={interactive && onSelect ? () => onSelect(index) : undefined}
            aria-label={
              interactive
                ? `Posição ${index + 1}${display ? `: ${display}` : ", vazia"}`
                : undefined
            }
            tabIndex={interactive ? 0 : -1}
          >
            <span className="tile__letter">{display || "\u00a0"}</span>
            <span className="tile__slot" aria-hidden="true">
              {index + 1}
            </span>
          </Component>
        );
      })}
    </div>
  );
}
