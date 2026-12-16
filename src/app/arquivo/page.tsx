import type { Metadata } from "next";
import { ArchiveBrowser } from "@/components/ArchiveBrowser";
import {
  classicPuzzles,
  doublePuzzles,
  FIRST_DATE,
  LAST_DATE,
} from "@/core/puzzle/catalog";
import { formatDatePtBr } from "@/core/time";

export const metadata: Metadata = {
  title: "Arquivo de desafios",
  description: "Todos os desafios publicados do TypeSwitch, com filtros por modo, mês e palavra.",
};

export default function ArchivePage() {
  return (
    <main className="page">
      <div className="container">
        <header className="page-heading">
          <p className="eyebrow">Arquivo aberto</p>
          <h1 className="page-heading__title">
            Todos os dias
            <br />
            <em>anteriores.</em>
          </h1>
          <p className="page-heading__lede">
            {classicPuzzles.length} edições publicadas entre {formatDatePtBr(FIRST_DATE)} e{" "}
            {formatDatePtBr(LAST_DATE)}. Desafios antigos podem ser rejogados a qualquer
            momento; a primeira tentativa oficial de hoje continua preservada.
          </p>
        </header>
        <ArchiveBrowser classic={classicPuzzles} double={doublePuzzles} />
      </div>
    </main>
  );
}
