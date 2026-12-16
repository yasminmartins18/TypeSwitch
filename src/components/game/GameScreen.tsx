"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Puzzle } from "@/core/engine/types";
import type { GameMode } from "@/core/engine/types";
import { dictionaryFor } from "@/core/dictionary/pt-br";
import { formatDatePtBr } from "@/core/time";
import { difficultyLabel } from "@/core/graph/difficulty";
import { computeStats } from "@/lib/stats";
import { getAttempts, type Attempt } from "@/lib/storage/db";
import { useGame } from "@/hooks/useGame";
import { usePreferences } from "@/components/ThemeProvider";
import { WordRow } from "./WordRow";
import { Keyboard } from "./Keyboard";
import { MoveHistory } from "./MoveHistory";
import { HintsPanel } from "./HintsPanel";
import { ResultDialog } from "./ResultDialog";
import { Countdown } from "@/components/Countdown";
import { shareResult } from "@/lib/share";

const MODE_TITLES: Record<GameMode, string> = {
  classic: "Classic Switch",
  perfect: "Perfect Switch",
  double: "Double Switch",
  infinite: "Infinite Switch",
};

const MODE_DESCRIPTIONS: Record<GameMode, string> = {
  classic: "Um desafio por dia. Um orçamento de movimentos. Toda eficiência conta.",
  perfect: "O orçamento é exatamente o caminho ótimo. Sem dicas, sem margem.",
  double: "Dois tabuleiros, um orçamento compartilhado. Administre cada letra.",
  infinite: "Treino livre: dicas liberadas e desfazer devolve o movimento.",
};

function useElapsed(startedAt: number | undefined, active: boolean): string {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!startedAt || !active) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [startedAt, active]);
  if (!startedAt) return "—";
  const seconds = Math.max(0, Math.floor(((now ?? startedAt) - startedAt) / 1000));
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function MoveBudget({ limit, left }: { limit: number; left: number }) {
  const used = limit - left;
  return (
    <div className="budget">
      <div className="budget__copy">
        <span className="metric__label">Movimentos</span>
        <strong>
          {left} <span>restantes</span>
        </strong>
      </div>
      <div
        className="budget__pips"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={used}
        aria-label={`${used} de ${limit} movimentos usados`}
      >
        {Array.from({ length: limit }, (_, index) => (
          <span
            key={index}
            className={index < used ? "budget__pip budget__pip--used" : "budget__pip"}
          />
        ))}
      </div>
    </div>
  );
}

interface GameScreenProps {
  puzzle: Puzzle;
  official: boolean;
  onNext?: () => void;
}

export function GameScreen({ puzzle: initialPuzzle, official, onNext }: GameScreenProps) {
  const game = useGame({ puzzle: initialPuzzle, official });
  const puzzle = game.state?.puzzle ?? initialPuzzle;
  const dictionary = dictionaryFor(puzzle.letters);
  const { reducedMotion } = usePreferences();
  const [streak, setStreak] = useState(0);
  const [closedResult, setClosedResult] = useState<string | null>(null);
  const dialogOpen = game.completed !== null && closedResult !== game.completed.id;
  const [shareFeedback, setShareFeedback] = useState("");

  const state = game.state;
  const board = state?.boards[state.currentBoard]?.board ?? puzzle.boards[0]!;
  const words = state?.boards[state.currentBoard]?.words ?? [board.start];
  const current = words[words.length - 1] ?? board.start;
  const elapsed = useElapsed(state?.startedAt, state?.status === "active");
  const canSubmit =
    !game.typingLocked &&
    game.draft.every((letter) => letter !== "") &&
    game.draft.join("") !== current;

  useEffect(() => {
    if (!game.completed) return;
    let cancelled = false;
    void getAttempts()
      .then((attempts) => {
        if (!cancelled) setStreak(computeStats(attempts).currentStreak);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [game.completed]);

  useEffect(() => {
    if (!shareFeedback) return;
    const timer = setTimeout(() => setShareFeedback(""), 2500);
    return () => clearTimeout(timer);
  }, [shareFeedback]);

  if (game.loading) {
    return (
      <main className="page game-page">
        <div className="container game-skeleton" aria-busy="true" aria-label="Carregando desafio">
          <div className="skeleton skeleton--eyebrow" />
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--board" />
          <div className="skeleton skeleton--keyboard" />
        </div>
      </main>
    );
  }

  if (game.locked && game.completed) {
    return (
      <main className="page game-page">
        <CompletedSummary
          attempt={game.completed}
          streak={streak}
          onShare={async () => {
            const result = await shareResult({ attempt: game.completed!, streak });
            setShareFeedback(result === "failed" ? "Não foi possível compartilhar." : "Resultado pronto.");
          }}
          onReview={() => setClosedResult(null)}
          onReplay={game.replayPuzzle}
        />
        <ResultDialog
          open={dialogOpen}
          attempt={game.completed}
          streak={streak}
          revealed={game.revealed}
          onClose={() => setClosedResult(game.completed?.id ?? null)}
          onReveal={game.reveal}
          onReplay={game.replayPuzzle}
          onNext={onNext}
        />
        <span className="sr-only" aria-live="polite">
          {shareFeedback}
        </span>
      </main>
    );
  }

  const isDouble = (state?.boards.length ?? 0) > 1;
  const hintsDisabled =
    game.typingLocked || puzzle.mode === "perfect";
  const share = async () => {
    if (!game.completed) return;
    const result = await shareResult({ attempt: game.completed, streak });
    setShareFeedback(
      result === "shared" ? "Compartilhado." : result === "copied" ? "Copiado." : "Não foi possível compartilhar.",
    );
  };

  return (
    <main className="page game-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Você está aqui">
          <Link href="/">Início</Link>
          <span aria-hidden="true">/</span>
          <Link href="/arquivo">Desafios</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">
            {puzzle.date ? formatDatePtBr(puzzle.date) : MODE_TITLES[puzzle.mode]}
          </span>
        </nav>

        <header className="game-header">
          <div>
            <p className="eyebrow">
              {puzzle.date ? `Desafio #${String(puzzle.number).padStart(3, "0")}` : "Treino livre"}
              {puzzle.date ? ` · ${formatDatePtBr(puzzle.date)}` : ""}
              {game.replay ? " · repetição" : ""}
            </p>
            <h1 className="game-header__title">{MODE_TITLES[puzzle.mode]}</h1>
            <p className="game-header__description">{MODE_DESCRIPTIONS[puzzle.mode]}</p>
          </div>
          <div className="game-header__meta">
            <span className={`difficulty difficulty--${puzzle.difficulty}`}>
              {difficultyLabel(puzzle.difficulty)}
            </span>
            <span className="game-header__letters">{puzzle.letters} letras</span>
            <span className="game-header__timer" aria-label={`Tempo decorrido ${elapsed}`}>
              {elapsed}
            </span>
          </div>
        </header>

        {game.replay && (
          <div className="notice notice--info" role="status">
            Modo treino. Este resultado não altera estatísticas oficiais.
          </div>
        )}

        <div className="game-layout">
          <section className="board-card" aria-label="Tabuleiro do desafio">
            {isDouble && (
              <div className="board-tabs" role="tablist" aria-label="Tabuleiros do Double Switch">
                {state!.boards.map((item, index) => (
                  <button
                    key={index}
                    type="button"
                    role="tab"
                    aria-selected={state!.currentBoard === index}
                    className={`board-tab${state!.currentBoard === index ? " board-tab--active" : ""}${
                      item.solved ? " board-tab--solved" : ""
                    }`}
                    onClick={() => game.selectBoard(index)}
                  >
                    <span className="board-tab__index">0{index + 1}</span>
                    <span>
                      {dictionary.display(item.board.start).toUpperCase()} →{" "}
                      {dictionary.display(item.board.target).toUpperCase()}
                    </span>
                    <span className="board-tab__status">{item.solved ? "✓" : "•"}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="board-card__labels">
              <span className="metric__label">Sua palavra</span>
              <span className="board-card__hint">toque numa posição e troque uma letra</span>
            </div>
            <WordRow
              key={`draft-${state?.currentBoard}-${words.length}`}
              word={game.draft.join("")}
              target={board.target}
              letters={puzzle.letters}
              variant="draft"
              selected={game.selected}
              interactive={!game.typingLocked}
              onSelect={game.selectPosition}
              ariaLabel={`Sua palavra em edição: ${game.draft.join("").toUpperCase() || "vazia"}`}
            />

            <div className="board-target">
              <span className="metric__label">Destino</span>
              <WordRow
                word={board.target}
                target={board.target}
                letters={puzzle.letters}
                variant="target"
                ariaLabel={`Palavra de destino: ${dictionary.display(board.target).toUpperCase()}`}
              />
            </div>

            <MoveBudget limit={puzzle.moveLimit} left={game.movesLeft} />

            <div className="message-slot" aria-live="polite" aria-atomic="true">
              {game.message && (
                <p className={`message message--${game.message.tone}`}>
                  {game.message.text}
                </p>
              )}
            </div>

            <div className="board-actions">
              <button
                type="button"
                className="button button--ghost"
                onClick={game.undo}
                disabled={game.typingLocked || words.length <= 1}
              >
                ↩ Desfazer
              </button>
              <button
                type="button"
                className="button button--ghost"
                onClick={game.clearAll}
                disabled={game.typingLocked}
              >
                Limpar
              </button>
              <details className="menu">
                <summary className="button button--ghost">Opções</summary>
                <div className="menu__panel">
                  <Link href="/como-jogar">Como jogar</Link>
                  {puzzle.mode !== "perfect" && (
                    <button type="button" onClick={() => game.useHint("position")} disabled={hintsDisabled}>
                      Pedir uma dica
                    </button>
                  )}
                  <button type="button" onClick={game.abandon} disabled={game.typingLocked}>
                    Desistir
                  </button>
                </div>
              </details>
            </div>

            <Keyboard
              onLetter={game.setLetter}
              onBackspace={game.clearLetter}
              onEnter={game.submit}
              onClear={game.clearAll}
              disabled={game.typingLocked}
              canSubmit={canSubmit}
            />

            <p className="board-tip">
              Teclado físico: letras, setas, Backspace e Enter.{" "}
              {puzzle.mode === "perfect"
                ? "No Perfect, o limite é o número ótimo de movimentos."
                : puzzle.mode === "infinite"
                  ? "No treino, desfazer devolve o movimento."
                  : "Desfazer não devolve movimentos em modos competitivos."}
            </p>
          </section>

          <aside className="game-aside">
            <section className="panel">
              <h2 className="panel-title">O desafio</h2>
              <p className="panel-copy">
                Transforme{" "}
                <strong>{dictionary.display(board.start).toUpperCase()}</strong> em{" "}
                <strong>{dictionary.display(board.target).toUpperCase()}</strong>{" "}
                mudando exatamente uma letra por vez. Todas as palavras intermediárias
                precisam existir no dicionário.
              </p>
              <dl className="facts">
                <div>
                  <dt>Ótimo</dt>
                  <dd>{puzzle.optimalMoves} movimentos</dd>
                </div>
                <div>
                  <dt>Limite</dt>
                  <dd>{puzzle.moveLimit} movimentos</dd>
                </div>
                <div>
                  <dt>Dicionário</dt>
                  <dd>{puzzle.letters} letras · PT-BR</dd>
                </div>
              </dl>
            </section>

            {puzzle.mode !== "perfect" ? (
              <HintsPanel
                hint={game.hint}
                disabled={hintsDisabled}
                free={puzzle.mode === "infinite"}
                hintsUsed={state?.hintsUsed ?? 0}
                onHint={game.useHint}
                onDismiss={game.dismissHint}
              />
            ) : (
              <section className="panel panel--muted">
                <h2 className="panel-title">Sem dicas</h2>
                <p className="panel-copy">
                  O Perfect Switch é resolvido no limite exato. Nenhuma dica competitiva
                  é oferecida neste modo.
                </p>
              </section>
            )}

            <section className="panel">
              <div className="panel-heading">
                <h2 className="panel-title">Seu caminho</h2>
                <span className="panel-counter">{Math.max(0, words.length - 1)} jogadas</span>
              </div>
              <MoveHistory words={words} target={board.target} />
            </section>

            {!game.completed && (
              <section className="panel panel--muted">
                <h2 className="panel-title">Validação</h2>
                <p className="panel-copy">
                  O motor local confere cada letra e o dicionário na hora. Ao final, a
                  partida pode ser reenviada para validação no servidor.
                </p>
              </section>
            )}

            {game.completed && (
              <section className="panel">
                <h2 className="panel-title">Resultado</h2>
                <p className="panel-copy">
                  {game.completed.won
                    ? `Concluído em ${game.completed.movesSpent} movimentos, com ${game.completed.stars} estrela(s).`
                    : "Desafio encerrado. Você pode revelar a solução ou treinar novamente."}
                </p>
                <div className="panel-actions">
                  <button type="button" className="button button--primary button--small" onClick={share}>
                    Compartilhar
                  </button>
                  <button
                    type="button"
                    className="button button--ghost button--small"
                    onClick={() => setClosedResult(null)}
                  >
                    Ver resultado
                  </button>
                </div>
              </section>
            )}

            <div className="game-aside__footer">
              {game.completed ? <Countdown /> : <span className="muted">Feito para o seu navegador.</span>}
            </div>
          </aside>
        </div>

        {!reducedMotion && game.completed?.won && !dialogOpen && <div className="sr-only">Vitória</div>}

        <ResultDialog
          open={dialogOpen}
          attempt={game.completed}
          streak={streak}
          revealed={game.revealed}
          onClose={() => setClosedResult(game.completed?.id ?? null)}
          onReveal={game.reveal}
          onReplay={game.replayPuzzle}
          onNext={onNext}
        />
        <span className="sr-only" aria-live="polite">
          {shareFeedback}
        </span>
      </div>
    </main>
  );
}

function CompletedSummary({
  attempt,
  streak,
  onShare,
  onReview,
  onReplay,
}: {
  attempt: Attempt;
  streak: number;
  onShare: () => void;
  onReview: () => void;
  onReplay: () => void;
}) {
  return (
    <div className="container">
      <div className="completed">
        <p className="eyebrow">Resultado oficial registrado</p>
        <h1 className="completed__title">
          {attempt.won ? "Você já resolveu este desafio." : "Este desafio já foi encerrado."}
        </h1>
        <p className="completed__stars" aria-label={`${attempt.stars} estrelas`}>
          {"★".repeat(attempt.stars)}
          {"☆".repeat(3 - attempt.stars)}
        </p>
        <p className="completed__copy">
          {attempt.won
            ? `${attempt.movesSpent} movimentos · ótimo de ${attempt.optimalMoves} · ${attempt.assisted ? "resolução assistida" : "sem dicas"}`
            : `${attempt.movesSpent} de ${attempt.moveLimit} movimentos usados.`}
        </p>
        <div className="completed__actions">
          <button type="button" className="button button--primary" onClick={onReview}>
            Ver resultado e compartilhar
          </button>
          <button type="button" className="button button--ghost" onClick={onShare}>
            Compartilhar
          </button>
          <button type="button" className="button button--ghost" onClick={onReplay}>
            Treinar este desafio
          </button>
        </div>
        <p className="completed__note">
          A primeira tentativa oficial é preservada. Replays entram como treino e não
          alteram a sequência diária.
        </p>
        {streak > 0 && <p className="completed__streak">{streak} dias de sequência 🔥</p>}
        <div className="completed__nav">
          <Link href="/arquivo" className="button button--text">
            ← Voltar ao arquivo
          </Link>
          <Countdown />
        </div>
      </div>
    </div>
  );
}
