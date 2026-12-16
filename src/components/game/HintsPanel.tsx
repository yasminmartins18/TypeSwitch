"use client";

import type { Hint, HintType } from "@/core/engine/hints";

interface HintsPanelProps {
  hint: Hint | null;
  disabled: boolean;
  free: boolean;
  hintsUsed: number;
  onHint: (type: HintType) => void;
  onDismiss: () => void;
}

export function HintsPanel({
  hint,
  disabled,
  free,
  hintsUsed,
  onHint,
  onDismiss,
}: HintsPanelProps) {
  return (
    <section className="hints" aria-labelledby="hints-title">
      <div className="hints__header">
        <h2 id="hints-title" className="panel-title">
          Dicas
        </h2>
        <span className="hints__note">
          {free ? "livres no treino" : hintsUsed > 0 ? `${hintsUsed} usada(s) · assistido` : "marcam a partida como assistida"}
        </span>
      </div>
      <div className="hints__buttons">
        <button
          type="button"
          className="chip-button"
          disabled={disabled}
          onClick={() => onHint("position")}
        >
          Uma posição
        </button>
        <button
          type="button"
          className="chip-button"
          disabled={disabled}
          onClick={() => onHint("letter")}
        >
          Uma letra
        </button>
        <button
          type="button"
          className="chip-button"
          disabled={disabled}
          onClick={() => onHint("next-word")}
        >
          Próxima palavra
        </button>
      </div>
      {hint && (
        <div className={`hint-card hint-card--${hint.kind}`} role="status">
          <p>{hint.message}</p>
          <button type="button" className="hint-card__close" onClick={onDismiss} aria-label="Fechar dica">
            ×
          </button>
        </div>
      )}
    </section>
  );
}
