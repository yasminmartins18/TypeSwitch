# TYPESWITCH

**Product Requirements Document — PRD v1.0**

**Slogan:** Uma letra muda tudo.

## 1. Visão do produto

Desenvolver o TypeSwitch, um web app de desafios linguísticos diários em português brasileiro, inspirado no formato de consumo, simplicidade, compartilhamento e recorrência de jogos como Termo e Wordle, porém com uma mecânica central própria baseada na transformação progressiva de palavras.

O produto deve ser extremamente intuitivo, rápido, acessível, responsivo e satisfatório de jogar.

O objetivo é criar um jogo que possa se tornar parte da rotina diária dos usuários, incentivando o raciocínio lógico, a criatividade e a expansão do vocabulário.

## 2. Princípios fundamentais

- O jogador deve conseguir começar a jogar imediatamente.
- Não exigir cadastro para acessar o jogo.
- Priorizar dispositivos móveis sem prejudicar a experiência desktop.
- Explicar a mecânica em menos de 30 segundos.
- Proporcionar desafios curtos, mas intelectualmente estimulantes.
- Oferecer diferentes caminhos para solucionar um mesmo desafio.
- Recompensar eficiência, criatividade e consistência.
- Garantir que todos os desafios publicados sejam matematicamente solucionáveis.
- Possuir identidade visual própria, sem simplesmente reproduzir a interface do Termo.
- Minimizar custos operacionais e dependências externas.
- Não utilizar inteligência artificial generativa durante a execução normal do jogo.

## 3. Mecânica principal

Cada desafio apresenta duas palavras previamente definidas:

- Palavra inicial.
- Palavra de destino.

O jogador começa com a palavra inicial e deve transformá-la progressivamente até alcançar a palavra de destino.

### 3.1 Regras obrigatórias

1. Apenas uma posição da palavra pode ser modificada por movimento.
2. A quantidade de letras deve permanecer constante durante a partida.
3. Não é permitido inserir ou remover letras.
4. Não é permitido reorganizar simultaneamente múltiplas letras.
5. Toda palavra intermediária precisa estar presente no dicionário oficial do TypeSwitch.
6. Uma jogada inválida não deve consumir movimentos.
7. Uma palavra idêntica à atual não constitui uma jogada.
8. O jogador pode realizar movimentos que não aproximem imediatamente a palavra do destino.
9. Não existe obrigação de seguir o caminho calculado pelo sistema.
10. Qualquer caminho válido que alcance o destino dentro das regras do modo deve ser aceito.

### 3.2 Exemplo

Palavra inicial: CANTO

Palavra de destino: MENTA

CANTO → CANTA → MANTA → MENTA

Total: 3 movimentos.

Exemplo de jogada inválida:

CANTO → MANTA

Motivo: duas posições foram modificadas simultaneamente.

### 3.3 Limite de movimentos

O limite deve ser dinâmico e determinado pela dificuldade do desafio.

Configuração inicial sugerida:

- Fácil: solução ótima + 4 movimentos.
- Normal: solução ótima + 3 movimentos.
- Difícil: solução ótima + 2 movimentos.
- Perfect Switch: exatamente a solução ótima.

Esses valores devem ser configuráveis e posteriormente ajustados com dados reais dos jogadores.

### 3.4 Sistema de pontuação

Utilizar três classificações de vitória:

- 3 estrelas: quantidade mínima possível de movimentos.
- 2 estrelas: até dois movimentos adicionais.
- 1 estrela: demais soluções dentro do limite.

Uma partida concluída com dicas recebe uma indicação de resolução assistida e não deve ser contabilizada como vitória perfeita.

A vitória perfeita deve ser uma conquista relevante dentro do jogo.

### 3.5 Desfazer movimentos

Permitir que o jogador desfaça uma jogada e retorne ao estado anterior.

No modo diário competitivo, desfazer uma jogada não restitui o movimento consumido. No modo de treinamento, permitir desfazer livremente.

Revisitar palavras anteriormente utilizadas deve ser permitido, mas continua consumindo movimentos.

## 4. Modos de jogo

### 4.1 Classic Switch

Modo principal do TypeSwitch.

- Um desafio diário.
- Palavras de cinco letras.
- Palavra inicial e destino visíveis.
- Limite dinâmico de movimentos.
- Dificuldade variável.
- Histórico individual de jogadas.
- Classificação de eficiência ao finalizar.

### 4.2 Double Switch

Apresenta dois desafios simultaneamente.

Cada desafio possui sua própria palavra inicial e palavra de destino.

O jogador pode alternar entre os tabuleiros, administrando um orçamento compartilhado de movimentos.

O modo termina quando ambos os desafios forem solucionados ou o orçamento for esgotado.

### 4.3 Perfect Switch

Modo voltado para jogadores experientes.

O sistema informa a menor quantidade possível de movimentos, e o jogador deve encontrar qualquer solução que respeite exatamente esse limite.

Não aceitar movimentos adicionais.

Não disponibilizar dicas competitivas nesse modo.

### 4.4 Infinite Switch

Modo de treinamento ilimitado.

Permitir selecionar:

- Quantidade de letras.
- Dificuldade.
- Limite de movimentos.
- Uso de dicas.
- Partidas com ou sem limite de tempo, futuramente.

Os resultados não interferem na sequência de desafios diários.

Não utilizar desafios futuros já agendados no catálogo de treinamento.

### 4.5 Long Switch

Desafios envolvendo palavras de seis ou sete letras.

A dificuldade deve ser determinada pela estrutura do grafo, e não exclusivamente pela quantidade de letras.

### 4.6 Marathon Switch

O jogador resolve uma sequência progressiva de desafios.

Possibilitar utilizar a palavra de destino de uma transformação como palavra inicial da próxima.

A dificuldade aumenta conforme o progresso.

### 4.7 Speed Switch

Modo baseado em velocidade.

- Cronômetro.
- Limite de movimentos configurável.
- Estatísticas de tempo.
- Recordes pessoais.
- Classificação competitiva em uma fase futura.

### 4.8 Daily Archive

Arquivo contendo todos os desafios publicados desde o lançamento.

O jogador deve conseguir recuperar desafios que não conseguiu jogar anteriormente.

## 5. Sistema de desafios diários

Todos os jogadores devem receber os mesmos desafios oficiais em uma determinada data.

A renovação acontece à meia-noite, considerando o fuso horário America/Sao_Paulo.

Cada modo diário deve possuir um desafio independente.

Cada desafio deverá armazenar:

- Identificador único.
- Número sequencial.
- Data de publicação.
- Modo de jogo.
- Palavra inicial.
- Palavra de destino.
- Quantidade de letras.
- Dificuldade.
- Menor número possível de movimentos.
- Limite de movimentos.
- Versão do dicionário.
- Versão das regras.
- Status de publicação.

O sistema deve trabalhar com desafios previamente gerados, validados e agendados.

Preparar um calendário de pelo menos 90 dias antes do lançamento público.

Não depender de geração em tempo real durante a virada do dia.

Desafios futuros e seus caminhos de resolução não devem ser expostos no bundle do frontend ou nas respostas públicas da API.

Uma vez publicado, um desafio deve permanecer estável, utilizando a mesma versão do dicionário e das regras para garantir justiça e reprodutibilidade.

## 6. Arquivo de desafios anteriores

Implementar uma interface de calendário mensal.

Cada data deve indicar o estado individual do jogador:

- Não jogado.
- Em andamento.
- Concluído.
- Concluído perfeitamente.
- Concluído com dicas.
- Não solucionado.
- Indisponível por se tratar de uma data futura.

Permitir navegação entre meses e filtragem por modo de jogo.

Partidas interrompidas devem poder ser retomadas.

Desafios perdidos poderão ser repetidos no modo de treinamento.

A primeira tentativa oficial deve permanecer registrada.

Completar um desafio antigo não deve restaurar artificialmente uma sequência diária que foi interrompida.

Manter estatísticas de arquivo separadas das estatísticas de participação diária.

## 7. Dicionário oficial

O dicionário é um componente crítico do TypeSwitch.

Utilizar fontes linguísticas abertas, com licenças compatíveis com a distribuição comercial do produto.

Uma fonte inicial candidata é a lista brasileira derivada do br.ispell, disponibilizada pelo IME-USP.

Documentar origem, licença, atribuição e transformações realizadas sobre cada fonte.

### 7.1 Pipeline de processamento

Construir scripts para:

1. Importar os arquivos de palavras.
2. Converter para UTF-8.
3. Normalizar caracteres Unicode.
4. Remover duplicatas.
5. Identificar palavras com caracteres inválidos.
6. Separar palavras por comprimento.
7. Identificar grafias equivalentes após normalização.
8. Aplicar listas de inclusão e exclusão.
9. Classificar palavras por frequência e familiaridade.
10. Gerar os arquivos de distribuição.
11. Construir os índices utilizados pelo motor de grafos.
12. Versionar os resultados.

### 7.2 Regras linguísticas

Aceitar inicialmente:

- Substantivos.
- Adjetivos.
- Verbos.
- Conjugações verbais válidas.
- Plurais.
- Flexões de gênero.
- Palavras reconhecidas do português brasileiro.

Excluir inicialmente:

- Nomes próprios.
- Marcas comerciais utilizadas exclusivamente como nomes próprios.
- Siglas.
- Abreviações.
- Grafias incorretas.
- Palavras com espaços ou hífens.
- Termos estrangeiros não incorporados ao português.

Palavras ofensivas, arcaicas ou extremamente incomuns não devem ser selecionadas automaticamente como início ou destino de desafios oficiais.

Sua aceitação como palavra intermediária deve ser definida por uma política editorial documentada.

### 7.3 Acentuação

Adotar uma experiência de digitação simplificada:

- Ignorar diferenciações de acentos e cedilha durante a comparação das letras.
- Permitir que o jogador digite palavras sem acentuação.
- Preservar a grafia original para fins de apresentação.
- Considerar grafias normalizadas equivalentes como um mesmo nó do grafo.
- Não contabilizar a alteração exclusiva de um acento como movimento válido.

Por exemplo, AVÓ e AVÔ compartilham a mesma representação normalizada e não constituem uma transformação entre si.

Documentar claramente essa regra no tutorial.

### 7.4 Separação de vocabulários

Criar três conjuntos de palavras:

**Accepted Words:** todas as palavras autorizadas como jogadas.

**Puzzle Words:** palavras suficientemente familiares para serem utilizadas como início ou destino de desafios oficiais.

**Preferred Path Words:** palavras comuns e adequadas para a construção de soluções recomendadas.

Uma palavra pode ser aceita durante o jogo sem necessariamente ser utilizada como palavra de destino.

### 7.5 Correções da comunidade

Quando uma palavra não for reconhecida, disponibilizar a opção de reportá-la.

O painel administrativo deve permitir aprovar, rejeitar e revisar sugestões.

Alterações aprovadas devem entrar em novas versões do dicionário, sem modificar retroativamente desafios existentes.

## 8. Motor de jogo

Desenvolver um motor independente da interface gráfica, utilizando TypeScript puro.

O motor deverá ser compartilhado entre frontend, backend e testes.

Não misturar regras de jogo com componentes React.

### 8.1 Representação em grafos

Cada palavra normalizada representa um vértice.

Existe uma conexão entre duas palavras quando elas:

- Possuem o mesmo comprimento.
- Diferem em exatamente uma posição.
- Pertencem ao dicionário correspondente.

Utilizar a distância de Hamming para validar mudanças de uma única letra.

### 8.2 Índice de vizinhança

Evitar comparações entre todas as palavras do dicionário.

Construir índices baseados em padrões com caracteres curingas.

Exemplo para CANTO:

- *ANTO
- C*NTO
- CA*TO
- CAN*O
- CANT*

Palavras que compartilham um padrão podem ser candidatas a uma conexão no grafo.

### 8.3 Algoritmos de resolução

Utilizar Breadth-First Search (BFS) para encontrar caminhos mínimos em grafos não ponderados.

Utilizar Bidirectional BFS quando benchmarks demonstrarem benefícios para consultas entre dois vértices.

O algoritmo deve fornecer:

- Existência de uma solução.
- Comprimento da solução mínima.
- Um caminho mínimo válido.
- Distância entre uma palavra intermediária e o destino.
- Identificação de palavras alcançáveis.
- Informações de dificuldade.

Calcular a quantidade de caminhos mínimos utilizando programação dinâmica sobre as distâncias calculadas, evitando enumerar desnecessariamente todas as soluções possíveis.

### 8.4 Funções principais

Implementar interfaces equivalentes a:

- normalizeWord()
- isAcceptedWord()
- validateMove()
- getNeighbors()
- findShortestPath()
- getShortestDistance()
- countShortestPaths()
- calculateDifficulty()
- generatePuzzle()
- validatePuzzle()
- calculateScore()
- getHint()
- applyMove()
- undoMove()
- finishGame()

### 8.5 Validação de jogadas

Toda jogada deve passar pelas seguintes verificações:

1. A partida está ativa.
2. A palavra possui o comprimento esperado.
3. Exatamente uma posição foi alterada.
4. A palavra existe no dicionário correspondente.
5. O jogador possui movimentos disponíveis.
6. As regras específicas do modo foram respeitadas.

Após a validação, atualizar o histórico e verificar a condição de vitória ou derrota.

O backend deve validar independentemente os resultados competitivos, sem confiar apenas na validação do frontend.

## 9. Sistema de geração de desafios

Construir um gerador capaz de produzir desafios automaticamente a partir do grafo.

### 9.1 Processo de geração

- Selecionar uma palavra inicial familiar.
- Identificar destinos alcançáveis.
- Calcular a distância mínima.
- Verificar a quantidade de caminhos disponíveis.
- Avaliar a familiaridade das palavras intermediárias.
- Classificar a dificuldade.
- Eliminar desafios repetitivos.
- Verificar a existência de uma solução composta por palavras razoavelmente comuns.
- Disponibilizar o desafio para aprovação e agendamento.

### 9.2 Classificação de dificuldade

Considerar:

- Número mínimo de movimentos.
- Quantidade de caminhos mínimos.
- Quantidade de alternativas disponíveis por etapa.
- Raridade das palavras intermediárias.
- Presença de becos sem saída.
- Necessidade de alterar letras que já coincidem com o destino.
- Frequência das palavras na linguagem cotidiana.
- Taxa histórica de resolução de desafios semelhantes.

Não classificar a dificuldade exclusivamente pelo tamanho das palavra ou número de movimentos.

A dificuldade inicial será heurística e deverá ser calibrada com testes e dados reais.

### 9.3 Critérios de qualidade

Evitar:

- Desafios triviais resolvidos em uma única alteração, exceto em tutoriais.
- Desafios que dependam exclusivamente de palavras obscuras.
- Repetições excessivas das mesmas palavras.
- Desafios semanticamente inadequados.
- Soluções impossíveis.
- Sequências que utilizem apenas pequenas variações de plural ou gênero.

## 10. Interface e identidade visual

Criar uma identidade visual própria para o TypeSwitch.

Direção de arte:

- Minimalista.
- Moderna.
- Tipográfica.
- Geométrica.
- Interativa.
- Inspirada em jogos de lógica e interfaces editoriais.
- Sem excesso de elementos decorativos.

### 10.1 Paleta inicial sugerida

| Aplicação | Cor |
|---|---|
| Fundo escuro | #101014 |
| Superfícies | #1B1B23 |
| Cor primária | #A78BFA |
| Sucesso | #34D399 |
| Atenção | #FBBF24 |
| Erro | #FB7185 |
| Texto principal | #F5F5F7 |
| Texto secundário | #A1A1AA |

Implementar tema claro e escuro.

A paleta é uma proposta inicial e deve ser refinada durante a criação do design system.

### 10.2 Tipografia

Utilizar uma fonte moderna e legível para a interface.

Considerar Space Grotesk para títulos e Inter para textos e elementos funcionais.

Utilizar caracteres facilmente distinguíveis nos blocos de letras.

### 10.3 Tela principal

A interface deverá conter:

- Logotipo TypeSwitch.
- Seletor de modos.
- Número do desafio diário.
- Palavra de destino permanentemente visível.
- Palavra inicial e histórico da transformação.
- Palavra atual interativa.
- Quantidade de movimentos utilizados e disponíveis.
- Teclado virtual.
- Botão de confirmação.
- Botão para desfazer.
- Acesso ao tutorial.
- Acesso ao calendário.
- Acesso às estatísticas.

A área de jogo deve ser a protagonista da página.

### 10.4 Interação com as letras

O jogador deve conseguir selecionar uma posição da palavra atual e digitar sua substituição.

Também deve ser possível digitar a palavra completa e deixar o motor verificar se exatamente uma letra foi alterada.

Após uma jogada válida:

- Registrar a palavra no histórico.
- Destacar a letra modificada.
- Atualizar o contador.
- Criar uma transição visual suave.
- Atualizar o estado da partida.

Permitir jogar integralmente pelo teclado físico ou pelo teclado virtual.

### 10.5 Feedback visual

Utilizar cores e símbolos distintos para:

- Letras alteradas.
- Letras coincidentes com o destino.
- Jogadas inválidas.
- Palavra atual.
- Vitória perfeita.
- Vitória comum.

Uma letra coincidente com o destino não deve ser bloqueada. Algumas soluções exigem modificar temporariamente posições que já estão corretas.

### 10.6 Animações e microinterações

Criar animações satisfatórias, porém rápidas:

- Flip ou morph da letra substituída.
- Pequeno efeito elástico ao confirmar uma jogada.
- Shake em palavras inválidas.
- Transição do histórico.
- Animação de progresso.
- Celebração de vitória.
- Celebração especial para vitórias perfeitas.
- Microinterações nos botões e seletores.

Respeitar a configuração prefers-reduced-motion.

Sons e efeitos sonoros devem ser opcionais.

## 11. Sistema de dicas

Disponibilizar dicas opcionais nos modos compatíveis.

Tipos de dica:

- Informar uma posição que pode ser alterada.
- Indicar uma letra que pode ser utilizada.
- Revelar a próxima palavra de um caminho válido.
- Alertar que uma determinada palavra não permite alcançar o destino dentro dos movimentos restantes.

O motor deve calcular as dicas a partir do estado atual da partida.

Não obrigar o usuário a seguir um caminho específico.

Registrar a utilização de dicas para fins estatísticos.

A solução completa deve ser revelada somente mediante solicitação explícita após a derrota ou desistência.

## 12. Estatísticas e retenção

Registrar:

- Partidas iniciadas.
- Partidas concluídas.
- Taxa de vitória.
- Vitórias perfeitas.
- Sequência diária atual.
- Maior sequência.
- Média de movimentos.
- Eficiência média.
- Distribuição das vitórias.
- Desafios recuperados no arquivo.
- Desempenho individual por modo.
- Quantidade de partidas assistidas.

### 12.1 Sequências

A sequência deve representar dias consecutivos de conclusão do desafio Clássico oficial.

Outros modos poderão possuir sequências próprias.

Não considerar partidas infinitas ou desafios antigos para restaurar a sequência diária.

### 12.2 Compartilhamento

Gerar resultados compartilháveis sem revelar palavras intermediárias ou a solução.

Exemplo:

TypeSwitch #042 — Clássico

🟪🟪🟩🟪🟪
🟪🟩🟩🟪🟪
🟩🟩🟩🟩🟩

3/3 movimentos | ⭐⭐⭐

Sequência: 12 dias 🔥

Uma letra muda tudo.

O resultado deve poder ser copiado e compartilhado utilizando a Web Share API, com fallback para a área de transferência.

### 12.3 Conquistas futuras

- Primeira transformação.
- Primeira vitória perfeita.
- Sete dias consecutivos.
- Trinta dias consecutivos.
- Cem desafios concluídos.
- Mestre do Double Switch.
- Colecionador de desafios antigos.

Evitar transformar o produto em uma plataforma excessivamente gamificada que prejudique a simplicidade original.

## 13. Autenticação

O usuário deve conseguir jogar sem cadastro.

Persistir o progresso localmente desde o primeiro acesso.

Ao desejar sincronizar seus dados, disponibilizar autenticação opcional.

Métodos sugeridos:

- Google.
- E-mail com magic link.

O sistema deve permitir vincular uma sessão de convidado a uma conta permanente.

Durante a vinculação, reconciliar os dados locais e remotos sem duplicar partidas, resultados ou estatísticas.

Não bloquear a experiência inicial com telas de autenticação.

## 14. Arquitetura técnica

Adotar um monólito modular full-stack.

Não implementar microserviços inicialmente.

### Stack

- Next.js com App Router.
- React.
- TypeScript em modo strict.
- PostgreSQL.
- IndexedDB.
- Python para processamento linguístico.
- Vitest.
- Playwright.
- GitHub Actions.
- Docker.
- pnpm.

Fixar versões estáveis e compatíveis das dependências no momento da implementação.

### 14.1 Arquitetura lógica

Cliente Web/PWA
↓
Next.js — Interface e API
↓
Motor de jogo + Serviços de aplicação
↓
PostgreSQL / Supabase

Pipeline de palavras
↓
Processamento linguístico
↓
Dicionários versionados + Índices de grafos
↓
Gerador de desafios
↓
Calendário de publicação

### 14.2 Estrutura de diretórios

- src/app/ — Rotas, layouts e endpoints.
- src/components/ — Componentes reutilizáveis.
- src/features/game/ — Interface e estado de jogo.
- src/features/archive/ — Calendário e histórico.
- src/features/statistics/ — Estatísticas.
- src/features/auth/ — Autenticação.
- src/features/admin/ — Administração.
- src/core/engine/ — Regras do jogo.
- src/core/graph/ — Algoritmos de grafos.
- src/core/dictionary/ — Tratamento e validação de palavras.
- src/core/scoring/ — Pontuação.
- src/server/ — Serviços exclusivamente server-side.
- src/lib/ — Integrações externas.
- scripts/dictionary/ — Processamento linguístico.
- scripts/puzzles/ — Geração e validação de desafios.
- supabase/migrations/ — Migrações do banco.
- tests/ — Testes automatizados.
- docs/ — Documentação técnica e de produto.

## 15. Banco de dados

### profiles

Perfis, preferências, idioma e informações públicas opcionais.

### dictionaries

Versões do dicionário, origem, checksum e informações de licenciamento.

### puzzles

Desafios e metadados de dificuldade.

### puzzle_boards

Palavras iniciais, destinos e regras de cada tabuleiro.

Permitir que um desafio possua múltiplos tabuleiros, atendendo ao Double Switch e futuras variações.

### puzzle_schedules

Relacionamento entre datas, modos e desafios publicados.

### puzzle_solutions

Informações privadas sobre caminhos mínimos e validações do gerador.

### game_sessions

Estado da partida, jogador, desafio, modalidade oficial ou treinamento, movimentos, dicas e resultado.

### game_moves

Histórico ordenado de jogadas válidas e ações de desfazer.

### user_statistics

Estatísticas derivadas ou materializadas para consultas eficientes.

### word_reports

Sugestões e denúncias relacionadas ao dicionário.

Garantir integridade referencial, índices adequados, restrições de unicidade e prevenção de duplicidade em resultados oficiais.

Utilizar Row Level Security nas tabelas expostas pelo Supabase.

## 16. API

Implementar endpoints equivalentes a:

- GET /api/puzzles/daily
- GET /api/puzzles/archive
- GET /api/puzzles/:id
- POST /api/puzzles/practice
- POST /api/games
- GET /api/games/:id
- POST /api/games/:id/moves
- POST /api/games/:id/undo
- POST /api/games/:id/hint
- POST /api/games/:id/finish
- GET /api/statistics
- POST /api/word-reports
- POST /api/profile/sync

Separar endpoints administrativos dos endpoints públicos.

Utilizar operações idempotentes quando necessário, especialmente durante a sincronização de resultados.

A resolução final deve ser validada reproduzindo as jogadas registradas e verificando as regras da partida.

## 17. Painel administrativo

Criar uma interface administrativa protegida por permissões específicas.

Funcionalidades:

- Gerar desafios.
- Criar desafios manualmente.
- Visualizar soluções.
- Verificar dificuldade.
- Agendar desafios.
- Visualizar calendário editorial.
- Administrar versões do dicionário.
- Revisar palavras reportadas.
- Consultar métricas.
- Verificar a taxa de conclusão dos desafios.
- Ativar e desativar modos de jogo.
- Configurar parâmetros de dificuldade.

Impedir a publicação de desafios não validados.

Registrar ações administrativas relevantes em logs de auditoria.

## 18. Performance e escalabilidade

Priorizar processamento local para manter as interações rápidas.

Distribuir dicionários versionados por quantidade de letras.

Utilizar cache e compressão dos arquivos.

Carregar índices pesados apenas quando necessários.

Executar processamentos intensivos no navegador por meio de Web Workers, quando indicado pelos benchmarks.

Evitar consultar o banco de dados a cada tecla pressionada.

Utilizar cache de CDN para os desafios públicos e demais recursos estáticos.

Não utilizar Redis, filas distribuídas ou microserviços sem necessidade comprovada.

Metas iniciais:

- LCP inferior a 2,5 segundos no percentil 75.
- INP inferior a 200 milissegundos no percentil 75.
- CLS inferior a 0,1.
- Feedback local de jogadas em menos de 100 milissegundos após o carregamento do dicionário.
- Funcionamento em dispositivos móveis de entrada.

As metas deverão ser verificadas com testes reais de performance.

## 19. Progressive Web App

Implementar o TypeSwitch como PWA.

Recursos:

- Instalação na tela inicial.
- Ícones próprios.
- Manifest.
- Service worker.
- Cache de recursos estáticos.
- Recuperação de partidas após fechar o aplicativo.
- Funcionamento offline de desafios e dicionários previamente carregados.
- Sincronização ao restabelecer a conexão.

Não armazenar desafios futuros no dispositivo.

Notificações opcionais poderão ser adicionadas posteriormente para lembrar o jogador sobre o desafio diário.

## 20. Segurança e privacidade

- Validação server-side de resultados competitivos.
- Autorização em recursos privados.
- Row Level Security.
- Rate limiting.
- Proteção contra abuso de autenticação anônima.
- Proteção das credenciais administrativas.
- Sanitização de entradas.
- Validação dos contratos da API.
- Política de privacidade.
- Termos de uso.
- Minimização da coleta de dados.
- Respeito às preferências de privacidade e consentimento aplicáveis.

Não expor soluções completas de desafios atuais diretamente em endpoints públicos.

Reconhecer que jogadores podem utilizar programas externos para resolver desafios, pois o problema possui natureza algorítmica.

Não prometer um sistema totalmente invulnerável a trapaças.

Rankings públicos, caso implementados, devem possuir mecanismos adicionais de integridade.

## 21. Analytics

Monitorar eventos como:

- game_started
- game_completed
- game_failed
- invalid_move
- hint_used
- perfect_solution
- archive_opened
- result_shared
- tutorial_completed
- mode_selected
- account_linked
- word_reported

Acompanhar indicadores:

- Usuários ativos diários.
- Retenção D1, D7 e D30.
- Taxa de conclusão.
- Taxa de abandono.
- Tempo médio de partida.
- Distribuição de movimentos.
- Taxa de vitórias perfeitas.
- Taxa de compartilhamento.
- Utilização dos diferentes modos.
- Palavras frequentemente rejeitadas.

Utilizar essas métricas para melhorar o equilíbrio dos desafios e identificar problemas no dicionário.

## 22. Estratégia de testes

### Testes unitários

- Normalização de caracteres.
- Validação de palavras.
- Distância de Hamming.
- Construção de vizinhanças.
- Busca do caminho mínimo.
- Contagem de caminhos mínimos.
- Pontuação.
- Regras dos modos.
- Limites de movimentos.
- Cálculo de dificuldade.

### Testes de integração

- Publicação de desafios.
- Mudança de data à meia-noite.
- Persistência de partidas.
- Sincronização.
- Vinculação de contas.
- Validação de resultados.
- Versionamento de dicionários.
- Permissões administrativas.
- Proteção de desafios futuros.

### Testes end-to-end

- Iniciar uma partida como visitante.
- Completar o tutorial.
- Resolver um desafio.
- Receber feedback de palavra inválida.
- Desfazer uma jogada.
- Esgotar os movimentos.
- Recuperar um desafio antigo.
- Continuar uma partida interrompida.
- Compartilhar resultados.
- Jogar pelo teclado físico.
- Jogar pelo teclado virtual.
- Jogar offline após carregar o desafio.

Criar fixtures determinísticas para garantir que os testes não dependam do desafio real do dia.

## 23. Roadmap

### Fase 1 — Fundação

- Inicialização do repositório.
- Configuração da stack.
- Processamento do dicionário.
- Construção do motor de grafos.
- Algoritmos de resolução.
- Testes automatizados.
- Prova de conceito jogável.

### Fase 2 — Experiência principal

- Design system.
- Interface do jogo.
- Classic Switch.
- Teclado virtual.
- Animações.
- Tutorial.
- Persistência local.

### Fase 3 — Plataforma diária

- Banco de dados.
- Gerador de desafios.
- Agendamento.
- Painel administrativo.
- Calendário de desafios anteriores.
- Sistema de estatísticas.
- Compartilhamento.

### Fase 4 — Variações

- Double Switch.
- Perfect Switch.
- Infinite Switch.
- Sistema de dicas.
- Balanceamento.

### Fase 5 — Lançamento

- Autenticação opcional.
- PWA.
- Analytics.
- Monitoramento.
- SEO.
- Testes de performance.
- Revisão de acessibilidade.
- Preparação de 90 dias de desafios.
- Deploy em produção.

### Fase 6 — Expansão

- Long Switch.
- Marathon Switch.
- Speed Switch.
- Conquistas.
- Rankings.
- Desafios personalizados compartilháveis.
- Internacionalização.
- Eventual aplicativo nativo.

## 24. Monetização futura

O jogo principal deve permanecer gratuito.

Avaliar futuramente:

- Publicidade discreta fora da área de jogo.
- Temas cosméticos.
- Pacotes temáticos.
- Versão sem anúncios.
- Personalização visual.
- Desafios especiais.

Não vender vantagens competitivas, movimentos adicionais para desafios oficiais ou mecanismos de restauração artificial de sequência.

Não priorizar monetização antes de validar a retenção.

## 25. Documentação obrigatória

Manter atualizados:

- README.md
- docs/PRODUCT.md
- docs/ARCHITECTURE.md
- docs/GAME_RULES.md
- docs/DICTIONARY.md
- docs/GRAPH_ENGINE.md
- docs/DESIGN_SYSTEM.md
- docs/DATABASE.md
- docs/API.md
- docs/ROADMAP.md
- docs/DEPLOYMENT.md
- docs/TESTING.md
- docs/LICENSES.md
- AGENTS.md

O arquivo AGENTS.md deverá orientar agentes de desenvolvimento sobre arquitetura, padrões de código, regras de negócio e procedimentos de testes.

## 26. Diretrizes para implementação

Antes de desenvolver a interface final, validar a viabilidade do dicionário e do motor de grafos.

Gerar um relatório contendo:

- Quantidade de palavras válidas por comprimento.
- Quantidade de componentes conectados.
- Tamanho dos maiores componentes.
- Distribuição das distâncias mínimas.
- Exemplos de desafios solucionáveis.
- Quantidade de desafios adequados para publicação.
- Consumo de memória.
- Tempo de processamento.
- Limitações linguísticas identificadas.

Não criar funcionalidades simuladas ou apresentar dados fictícios como resultados reais.

Não utilizar mocks permanentes para substituir o motor do jogo.

Implementar cada fase com testes e documentação.

Garantir que o projeto possa ser executado localmente e implantado tanto em serviços gerenciados quanto em infraestrutura própria baseada em Docker.

Priorizar a qualidade da mecânica principal antes de investir em funcionalidades secundárias.

O resultado final deve ser um jogo completo, funcional, consistente, extensível e preparado para lançamento público.
