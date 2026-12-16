import type { Metadata } from "next";
import Link from "next/link";
import { PracticeArena } from "@/components/PracticeArena";

export const metadata: Metadata = {
  title: "Treino livre",
  description:
    "Infinite Switch: treine com 4, 5, 6 ou 7 letras, dicas liberadas e desfazer sem custo.",
};

export default function PracticePage() {
  return (
    <main className="page">
      <div className="container">
        <header className="page-heading">
          <p className="eyebrow">Infinite Switch</p>
          <h1 className="page-heading__title">
            Sem relógio.
            <br />
            <em>Sem desculpa.</em>
          </h1>
          <p className="page-heading__lede">
            O treino livre usa o mesmo dicionário e o mesmo motor do desafio
            diário, com dicas liberadas, desfazer que devolve movimentos e
            desafios de 4 a 7 letras. Nada aqui altera a sua sequência oficial.
          </p>
        </header>

        <PracticeArena />

        <div className="closing" style={{ paddingBottom: 0 }}>
          <p className="eyebrow">Pronto para valer?</p>
          <div className="closing__actions">
            <Link href="/jogar" className="button button--primary">
              Jogar o Classic de hoje
            </Link>
            <Link href="/como-jogar" className="button button--ghost">
              Revisar as regras
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
