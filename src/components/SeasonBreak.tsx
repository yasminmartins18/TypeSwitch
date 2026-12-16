import Link from "next/link";
import type { Puzzle } from "@/core/engine/types";
import { formatDatePtBr } from "@/core/time";
import { dictionary } from "@/core/dictionary/pt-br";

export function SeasonBreak({
  title,
  message,
  puzzle,
  href,
}: {
  title: string;
  message: string;
  puzzle?: Puzzle;
  href?: string;
}) {
  return (
    <main className="page">
      <div className="container narrow section">
        <p className="eyebrow">Intervalo entre temporadas</p>
        <h1 className="section__title">{title}</h1>
        <p className="lede">{message}</p>
        {puzzle && href && (
          <div className="daily-card daily-card--inline">
            <p className="eyebrow">Último publicado · {formatDatePtBr(puzzle.date!)}</p>
            <h2 className="daily-card__title">
              {dictionary.display(puzzle.boards[0]!.start).toUpperCase()}{" "}
              <span aria-hidden="true">→</span>{" "}
              {dictionary.display(puzzle.boards[0]!.target).toUpperCase()}
            </h2>
            <Link href={href} className="button button--primary">
              Jogar o último desafio
            </Link>
          </div>
        )}
        <div className="closing__actions">
          <Link href="/arquivo" className="button button--ghost">
            Explorar o arquivo
          </Link>
          <Link href="/treinar" className="button button--ghost">
            Treino livre
          </Link>
        </div>
      </div>
    </main>
  );
}
