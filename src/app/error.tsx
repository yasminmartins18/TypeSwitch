"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Mantém o erro no console para diagnóstico sem enviar dados a terceiros.
    console.error(error);
  }, [error]);

  return (
    <main className="page">
      <div className="container narrow section">
        <p className="eyebrow">Algo saiu do caminho</p>
        <h1 className="page-heading__title">
          Uma letra
          <br />
          <em>falhou.</em>
        </h1>
        <p className="lede" style={{ marginTop: 20 }}>
          O jogo encontrou um erro inesperado. Seu progresso local continua salvo.
          Tente recarregar a partida; se persistir, abra o arquivo e jogue outro
          desafio.
        </p>
        <div className="closing__actions" style={{ justifyContent: "flex-start" }}>
          <button type="button" className="button button--primary" onClick={reset}>
            Tentar novamente
          </button>
          <Link href="/jogar" className="button button--ghost">
            Voltar ao desafio
          </Link>
        </div>
      </div>
    </main>
  );
}
