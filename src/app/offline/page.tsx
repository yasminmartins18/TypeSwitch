import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sem conexão",
  description: "O TypeSwitch está offline. O desafio já visitado continua disponível.",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <main className="page">
      <div className="container narrow section">
        <p className="eyebrow">Modo offline</p>
        <h1 className="page-heading__title">
          Sem sinal.
          <br />
          <em>Com palavras.</em>
        </h1>
        <p className="lede" style={{ marginTop: 20 }}>
          Você está sem conexão e esta página ainda não está no cache. Se o
          desafio de hoje já foi aberto neste dispositivo, ele continua disponível
          em <strong>/jogar</strong>. Assim que a internet voltar, recarregue para
          sincronizar.
        </p>
        <div className="closing__actions" style={{ justifyContent: "flex-start" }}>
          <Link href="/jogar" className="button button--primary">
            Tentar o desafio salvo
          </Link>
          <Link href="/" className="button button--ghost">
            Voltar ao início
          </Link>
        </div>
      </div>
    </main>
  );
}
