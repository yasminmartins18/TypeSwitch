import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Termos de uso",
  description:
    "Termos de uso do TypeSwitch: jogo gratuito, sem cadastro, com progresso local e validação server-side.",
  alternates: { canonical: "/termos" },
};

export default function TermsPage() {
  return (
    <main className="page">
      <div className="container narrow">
        <header className="page-heading">
          <p className="eyebrow">Letras miúdas</p>
          <h1 className="page-heading__title">
            Termos de
            <br />
            <em>uso.</em>
          </h1>
          <p className="page-heading__lede">
            Regras simples para usar o TypeSwitch. Ao jogar, você concorda com os
            pontos abaixo.
          </p>
        </header>

        <div className="prose">
          <h2>1. O jogo</h2>
          <p>
            O TypeSwitch oferece desafios gratuitos de transformação de palavras
            em português brasileiro. O serviço pode mudar, ficar indisponível ou
            ser descontinuado. Não há garantia de disponibilidade contínua.
          </p>

          <h2>2. Uso pessoal e conduta</h2>
          <p>
            Você pode jogar, compartilhar resultados e usar o código conforme a
            licença do repositório. Não é permitido tentar burlar a validação,
            sobrecarregar a infraestrutura, automatizar contas ou explorar falhas
            para prejudicar outras pessoas.
          </p>

          <h2>3. Conteúdo e propriedade intelectual</h2>
          <p>
            A interface, o motor e os textos do TypeSwitch pertencem ao projeto.
            O dicionário é distribuído sob CC BY 4.0 e a lista de frequência sob
            MIT; os créditos estão na página de{" "}
            <Link href="/licencas">licenças</Link>. Resultados compartilhados podem
            ser reproduzidos livremente.
          </p>

          <h2>4. Sem conta no MVP</h2>
          <p>
            O progresso fica no seu navegador. Se você limpar os dados, trocar de
            dispositivo ou usar o modo privado, o histórico pode ser perdido. O
            TypeSwitch não consegue recuperar dados locais apagados.
          </p>

          <h2>5. Limitação de responsabilidade</h2>
          <p>
            O jogo é fornecido “como está”, sem garantias de adequação a um
            propósito específico. Na máxima extensão permitida pela lei, o projeto
            não responde por perdas indiretas decorrentes do uso ou da
            indisponibilidade do serviço.
          </p>

          <h2>6. Privacidade</h2>
          <p>
            O tratamento de dados é descrito na{" "}
            <Link href="/privacidade">política de privacidade</Link>. Em resumo:
            progresso local, validação server-side opcional e nenhuma publicidade.
          </p>

          <h2>7. Alterações</h2>
          <p>
            Estes termos podem ser atualizados com a evolução do produto. A data de
            revisão será indicada no repositório. O uso contínuo após uma alteração
            significa concordância com a nova versão.
          </p>

          <p className="muted" style={{ fontSize: "0.78rem" }}>
            Versão de dezembro de 2026. Documento de MVP, não substitui orientação
            jurídica profissional.
          </p>
        </div>
      </div>
    </main>
  );
}
