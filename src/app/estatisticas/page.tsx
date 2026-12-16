import type { Metadata } from "next";
import { StatsDashboard } from "@/components/StatsDashboard";

export const metadata: Metadata = {
  title: "Estatísticas",
  description: "Sua sequência, estrelas, eficiência e histórico no TypeSwitch — tudo local, sem cadastro.",
};

export default function StatsPage() {
  return (
    <main className="page">
      <div className="container">
        <header className="page-heading page-heading--split">
          <div>
            <p className="eyebrow">Seu caderno</p>
            <h1 className="page-heading__title">
              Números que
              <br />
              <em>contam histórias.</em>
            </h1>
          </div>
          <p className="page-heading__aside">
            Sequência conta apenas o Classic oficial. Perfect, Double, arquivo e treino
            têm registros próprios — e nenhum deles sai do seu navegador.
          </p>
        </header>
        <StatsDashboard />
      </div>
    </main>
  );
}
