import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacidade",
  description:
    "Como o TypeSwitch trata seus dados: progresso local no navegador, validação server-side sem conta e nenhuma publicidade.",
  alternates: { canonical: "/privacidade" },
};

export default function PrivacyPage() {
  return (
    <main className="page">
      <div className="container narrow">
        <header className="page-heading">
          <p className="eyebrow">Transparência</p>
          <h1 className="page-heading__title">
            Seus dados,
            <br />
            <em>seu navegador.</em>
          </h1>
          <p className="page-heading__lede">
            O TypeSwitch foi desenhado para funcionar sem cadastro. Esta página
            descreve exatamente o que fica no seu dispositivo, o que trafega e por
            quê.
          </p>
        </header>

        <div className="prose">
          <h2>O que fica no seu dispositivo</h2>
          <p>
            Partidas em andamento, tentativas concluídas, estatísticas, sequência,
            preferências de tema, som e movimento reduzido ficam no IndexedDB e no
            localStorage deste navegador. Nada disso é enviado automaticamente
            para um banco de dados do TypeSwitch.
          </p>
          <ul>
            <li>Sessões ativas: histórico de palavras, tabuleiros e orçamento.</li>
            <li>Tentativas: modo, data, movimentos, estrelas, dicas e duração.</li>
            <li>Preferências: tema, som e redução de movimento.</li>
            <li>Cache offline: páginas e arquivos estáticos do aplicativo.</li>
          </ul>

          <h2>O que trafega</h2>
          <p>
            Ao concluir uma partida oficial, o navegador pode enviar ao endpoint{" "}
            <code>/api/validate</code> o identificador do desafio, a sequência de
            jogadas e o número de dicas usadas. O servidor reproduz a partida para
            confirmar a integridade do resultado. O caminho ótimo não é devolvido
            nessa resposta.
          </p>
          <p>
            Como qualquer servidor web, a infraestrutura pode registrar dados
            técnicos de acesso (endereço IP, data e hora, user agent, rota) para
            segurança, diagnóstico e prevenção de abuso. Esses registros não são
            usados para publicidade nem vendidos.
          </p>

          <h2>Sem cadastro e sem rastreadores</h2>
          <p>
            O MVP não exige e-mail, senha ou login. Não há anúncios, pixels de
            terceiros, fingerprinting ou analytics de marketing. Se uma conta
            opcional for habilitada no futuro, esta política será atualizada antes
            da coleta.
          </p>

          <h2>Exportar e apagar</h2>
          <p>
            Em <Link href="/estatisticas">Estatísticas</Link> você pode exportar
            todo o histórico em JSON ou apagar os dados locais. Limpar os dados do
            site nas configurações do navegador também remove tudo. Como não há
            conta no MVP, não existe um servidor central para solicitar exclusão.
          </p>

          <h2>Cookies</h2>
          <p>
            O TypeSwitch não usa cookies de publicidade. Cookies estritamente
            necessários podem existir para sessão administrativa ou proteção
            contra abuso em implantações com Supabase. O jogo público funciona sem
            cookies.
          </p>

          <h2>Contato</h2>
          <p>
            Dúvidas sobre privacidade podem ser abertas no repositório do projeto.
            Esta é uma política de MVP e deve ser revisada antes de qualquer
            lançamento comercial.
          </p>

          <div className="closing__actions" style={{ justifyContent: "flex-start" }}>
            <Link href="/estatisticas" className="button button--ghost">
              Gerenciar meus dados
            </Link>
            <Link href="/termos" className="button button--text">
              Ler os termos de uso
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
