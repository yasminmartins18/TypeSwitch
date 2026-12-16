"use client";

import { useEffect, useRef, useState } from "react";
import type { Attempt } from "@/lib/storage/db";
import { buildShareText, copyText, shareResult } from "@/lib/share";
import { starsText } from "@/core/engine/scoring";
import { formatDuration } from "@/core/time";
import { modeLabel } from "@/core/puzzle/catalog";

export function Confetti({ count = 36 }: { count?: number }) {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const x = (index * 37) % 100;
        const delay = ((index * 13) % 90) / 100;
        const duration = 2.2 + ((index * 7) % 14) / 10;
        const rotate = (index * 53) % 360;
        const color = ["var(--accent)", "var(--lime)", "var(--gold)", "var(--pink)"][
          index % 4
        ];
        return (
          <span
            key={index}
            className="confetti__piece"
            style={
              {
                "--x": `${x}%`,
                "--delay": `${delay}s`,
                "--duration": `${duration}s`,
                "--rotate": `${rotate}deg`,
                "--color": color,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

interface ResultDialogProps {
  open: boolean;
  attempt: Attempt | null;
  streak: number;
  revealed: string[] | null;
  onClose: () => void;
  onReveal: () => void;
  onReplay: () => void;
  onNext?: () => void;
}

export function ResultDialog({
  open,
  attempt,
  streak,
  revealed,
  onClose,
  onReveal,
  onReplay,
  onNext,
}: ResultDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(""), 2600);
    return () => clearTimeout(timer);
  }, [feedback]);

  if (!attempt) return null;
  const won = attempt.won;
  const shareText = buildShareText({ attempt, streak });

  return (
    <dialog
      ref={ref}
      className="result-dialog"
      aria-labelledby="result-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
    >
      <div className="result-card">
        {won && <Confetti />}
        <button
          type="button"
          className="result-card__close"
          onClick={onClose}
          aria-label="Fechar resultado"
        >
          ×
        </button>
        <p className="eyebrow">
          TypeSwitch #{String(attempt.number).padStart(3, "0")} · {modeLabel(attempt.mode)}
        </p>
        <h2 id="result-title" className="result-card__title">
          {won ? (attempt.perfect ? "Perfeito." : "Desafio concluído.") : "Não foi dessa vez."}
        </h2>
        {won ? (
          <p className="result-card__stars" aria-label={`${attempt.stars} de 3 estrelas`}>
            {starsText(attempt.stars)}
          </p>
        ) : (
          <p className="result-card__subtitle">
            Você usou {attempt.movesSpent} de {attempt.moveLimit} movimentos.
            {attempt.hintsUsed > 0 ? " As dicas fizeram parte do caminho." : ""}
          </p>
        )}

        <div className="result-card__metrics">
          <div>
            <span className="metric__label">Movimentos</span>
            <strong>
              {attempt.movesSpent}
              <span>/{attempt.moveLimit}</span>
            </strong>
          </div>
          <div>
            <span className="metric__label">Ótimo</span>
            <strong>{attempt.optimalMoves}</strong>
          </div>
          <div>
            <span className="metric__label">Tempo</span>
            <strong>{formatDuration(attempt.durationMs)}</strong>
          </div>
          {streak > 0 && (
            <div>
              <span className="metric__label">Sequência</span>
              <strong>{streak} 🔥</strong>
            </div>
          )}
        </div>

        {attempt.assisted && won && (
          <p className="result-card__badge">Resolução assistida — não conta como vitória perfeita.</p>
        )}
        {attempt.perfect && (
          <p className="result-card__badge result-card__badge--perfect">
            Vitória perfeita registrada.
          </p>
        )}
        {attempt.official && attempt.serverStatus === "verified" && (
          <p className="result-card__badge result-card__badge--perfect">
            Partida validada no servidor.
          </p>
        )}
        {attempt.official && attempt.serverStatus === "pending" && (
          <p className="result-card__badge">Validação no servidor em andamento…</p>
        )}

        {!won && (
          <div className="result-card__solution">
            {revealed ? (
              <>
                <p className="metric__label">Solução de referência</p>
                <p className="solution-path">
                  {revealed.map((word, index) => (
                    <span key={`${word}-${index}`}>{word.toUpperCase()}</span>
                  ))}
                </p>
              </>
            ) : (
              <button type="button" className="button button--ghost" onClick={onReveal}>
                Revelar solução de referência
              </button>
            )}
          </div>
        )}

        <div className="result-card__preview" aria-hidden="true">
          {attempt.boards?.map((board, boardIndex) => (
            <div key={boardIndex} className="share-grid">
              {board.words.slice(1).map((word, row) => (
                <div key={`${word}-${row}`} className="share-grid__row">
                  {Array.from(word).map((letter, position) => (
                    <span
                      key={position}
                      className={
                        letter === board.target[position]
                          ? "share-cell share-cell--match"
                          : "share-cell"
                      }
                    />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="result-card__actions">
          <button
            type="button"
            className="button button--primary"
            onClick={async () => {
              const result = await shareResult({ attempt, streak });
              setFeedback(
                result === "shared"
                  ? "Compartilhado."
                  : result === "copied"
                    ? "Resultado copiado."
                    : "Não foi possível compartilhar.",
              );
            }}
          >
            Compartilhar resultado
          </button>
          <button
            type="button"
            className="button button--ghost"
            onClick={async () => {
              const ok = await copyText(shareText);
              setFeedback(ok ? "Resultado copiado." : "Não foi possível copiar.");
            }}
          >
            Copiar
          </button>
          <button type="button" className="button button--ghost" onClick={onReplay}>
            {attempt.official ? "Treinar este desafio" : "Jogar novamente"}
          </button>
          {onNext && (
            <button type="button" className="button button--ghost" onClick={onNext}>
              Próximo desafio
            </button>
          )}
          <button type="button" className="button button--text" onClick={onClose}>
            Continuar
          </button>
        </div>
        <p className="result-card__feedback" aria-live="polite">
          {feedback}
        </p>
      </div>
    </dialog>
  );
}
