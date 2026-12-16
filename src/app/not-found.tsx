import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page">
      <div className="container narrow section">
        <p className="eyebrow">Erro 404</p>
        <h1 className="page-heading__title">
          Essa palavra
          <br />
          <em>não existe.</em>
        </h1>
        <p className="lede" style={{ marginTop: 20 }}>
          A página que você procura saiu do dicionário, mudou de endereço ou nunca
          chegou a ser publicada. Desafios futuros também não aparecem por aqui.
        </p>
        <div className="closing__actions" style={{ justifyContent: "flex-start" }}>
          <Link href="/jogar" className="button button--primary">
            Jogar o desafio de hoje
          </Link>
          <Link href="/arquivo" className="button button--ghost">
            Explorar o arquivo
          </Link>
        </div>
      </div>
    </main>
  );
}
