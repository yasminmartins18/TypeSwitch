import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div>
          <p className="site-footer__brand">TypeSwitch</p>
          <p className="site-footer__tagline">Uma letra muda tudo.</p>
        </div>
        <nav aria-label="Rodapé" className="site-footer__links">
          <Link href="/jogar">Jogar</Link>
          <Link href="/arquivo">Arquivo</Link>
          <Link href="/estatisticas">Estatísticas</Link>
          <Link href="/como-jogar">Como jogar</Link>
          <Link href="/treinar">Treino</Link>
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/termos">Termos</Link>
          <Link href="/licencas">Licenças</Link>
        </nav>
        <div className="site-footer__meta">
          <p>
            Dicionário: lista do português brasileiro de Paulo Feofiloff
            (IME-USP), derivada do br.ispell de Ricardo Ueda Karpischek,{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" rel="noreferrer">
              CC BY 4.0
            </a>
            . Frequência: FrequencyWords, MIT.
          </p>
          <p>
            Sem anúncios, sem cadastro. Seu progresso fica no seu navegador.
          </p>
          <p className="site-footer__fine">
            © {new Date().getFullYear()} TypeSwitch · Feito para quem gosta de
            palavras.
          </p>
        </div>
      </div>
    </footer>
  );
}
