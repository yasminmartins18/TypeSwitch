# Plano de Implementação — TypeSwitch

> **Base:** PRD v1.0 (`docs/PRODUCT.md`)
> **Versão do plano:** 1.0 · 16/12/2026
> **Premissa de esforço:** 1 desenvolvedor full-stack sênior + apoio parcial de design. Estimativas em dias úteis; não são compromissos de data.

---

## 1. Estratégia em uma página

O maior risco do TypeSwitch não está na interface: está em provar que o dicionário brasileiro produz um grafo de 5 letras grande, conectado e interessante o suficiente para gerar desafios justos e variados. Por isso a ordem é **risco primeiro**:

```
M0 Fundação
  └─► M1 Dicionário + viabilidade  ◄── GATE GO/NO-GO
        └─► M2 Motor + gerador
              ├─► M3 Fatia vertical jogável (Classic local)
              └─► M4 Plataforma diária (DB, API, arquivo, stats, admin)
                    └─► M5 Modos + dicas
                          └─► M6 Lançamento (auth, PWA, analytics, 90 dias)
                                └─► M7 Expansão
```

Regras de execução:

- O motor é escrito e testado antes da UI final.
- Nenhum mock permanente substitui o motor; fixtures só para testes.
- Desafios são gerados, validados e agendados offline. Nada é gerado na virada do dia.
- O jogo funciona sem cadastro desde o primeiro acesso.
- Cada fase termina com um gate mensurável. Sem gate, não avança.
- Documentação e testes fazem parte da entrega, não são “depois”.
- O escopo do MVP é o Classic Switch completo e confiável; os demais modos entram em M5/M7.

---

## 2. Decisões de arquitetura

Estas decisões evitam retrabalho. Devem virar ADRs curtos em `docs/ARCHITECTURE.md` durante o M0.

| Área | Decisão | Justificativa | Consequência |
|---|---|---|---|
| Aplicação | Monólito modular Next.js (App Router) + React + TS strict | Stack do PRD; simples de operar e evoluir | Sem microserviços, Redis ou filas no MVP |
| Motor | `src/core` em TypeScript puro, sem React/Next/DOM/Node | Compartilhado entre cliente, servidor e testes | Regra de lint proíbe imports externos em `core` |
| Dicionário | Artefatos versionados gerados por pipeline Python offline | Determinismo, auditoria, offline, baixo custo | Manifest com versão, origem, licença e checksum |
| Validação no cliente | `Set` de palavras aceitas + Hamming | Feedback < 100 ms sem baixar o índice de vizinhança | Inválida localmente; servidor revalida |
| Dicas | Calculadas no servidor no MVP | Evita enviar o grafo ao cliente | Podem ficar offline em fase futura via worker |
| Persistência | Supabase (PostgreSQL + Auth + RLS) | Velocidade de entrega, RLS nativa | SQL portável; caminho Docker/Postgres documentado |
| Identidade | Guest-first com Supabase Anonymous Sign-In | Jogar sem cadastro + RLS desde o início | Limpeza periódica de anônimos; linking idempotente |
| Desafios | Pré-gerados; soluções privadas em `puzzle_solutions` | Justiça, estabilidade e anti-spoiler | Nunca incluir solução em payload público |
| Resultados | Validação server-side por replay das jogadas | Integridade competitiva | `finish` idempotente; logs de auditoria |
| Frontend | Tailwind + tokens CSS + `motion` para microinterações | Design system rápido e consistente | Respeitar `prefers-reduced-motion` |
| PWA | Serwist (service worker) + IndexedDB | Offline e retomada | Cache versionado; fila de sincronização |
| Testes | Vitest + Testing Library; Playwright; pytest para o pipeline | Cobertura por camada | Fixtures determinísticas, sem depender do dia |
| Tooling | pnpm, ESLint, Prettier, `tsc --noEmit` | Padrão único | Versões pinadas no `pnpm-lock.yaml` |
| Deploy | Vercel + Supabase gerenciado (caminho rápido); Docker + Postgres (alternativo) | Portabilidade exigida pelo PRD | Ambos documentados em `DEPLOYMENT.md` |

### 2.1 Regras de fronteira

- `src/core/**` não importa `react`, `next`, `@/server`, `@/features`, `node:*` nem `@supabase/*`.
- `src/server/**` pode importar `core` e `lib`, nunca `features` ou componentes.
- `src/features/**` importa `core` e `components`, nunca `server` diretamente.
- `src/app/api/**` é uma casca fina sobre `src/server/services`.
- Toda entrada de API passa por schema Zod; todo erro segue o mesmo envelope.

---

## 3. Marcos, esforço e gates

| Marco | Foco | Esforço | Gate |
|---|---|---|---|
| **M0** | Fundação: repo, stack, CI, docs, Docker | 5–7 d | **G0** — CI verde + build Docker + docs |
| **M1** | Dicionário, normalização, vocabulários, relatório de viabilidade | 12–17 d | **G1** — GO/NO-GO linguístico |
| **M2** | Motor de grafo, solver, contagem, dificuldade, gerador | 9–13 d | **G2** — 90 desafios Classic válidos |
| **M3** | Design system + Classic jogável local + tutorial | 10–14 d | **G3** — demo jogável ponta a ponta |
| **M4** | Banco, API, diário, arquivo, stats, compartilhamento, admin | 15–20 d | **G4** — fluxo diário em staging |
| **M5** | Dicas, Perfect, Infinite, Double, feature flags | 10–14 d | **G5** — modos completos e testados |
| **M6** | Auth, PWA, analytics, performance, a11y, SEO, 90 dias, deploy | 10–14 d | **G6** — prontidão de lançamento |
| **M7** | Long, Marathon, Speed, conquistas, rankings, i18n | contínuo | — |

**Total estimado:** 71–99 dias úteis (~15–20 semanas) para o MVP público, com M1→M2→M4 como caminho crítico. M3 pode começar em paralelo ao M2 usando fixtures.

---

## 4. Fase 0 — Fundação

**Objetivo:** repositório reprodutível, qualidade automatizada e documentação mínima para trabalhar sem ambiguidade.

| ID | Tarefa | Entregável | Esforço |
|---|---|---|---|
| M0-01 | Bootstrap Next.js (App Router, TS strict, pnpm, versões pinadas) | App roda localmente | 1 d |
| M0-02 | ESLint + Prettier + EditorConfig + scripts `lint`, `typecheck`, `test`, `build` | Qualidade padronizada | 0,5 d |
| M0-03 | Estrutura de diretórios do PRD (`core`, `features`, `server`, `tests`, `scripts`, `data`, `supabase`) | Esqueleto versionado | 0,5 d |
| M0-04 | Vitest + Testing Library + primeiro teste; Playwright instalado | Base de testes | 1 d |
| M0-05 | CI GitHub Actions: install, lint, typecheck, unit, build; cache pnpm | PR bloqueado se quebrar | 1 d |
| M0-06 | Dockerfile multi-stage + `docker compose` com Postgres local | Execução local e self-host | 1 d |
| M0-07 | Env validado com Zod, `.env.example`, separação server/client | Configuração segura | 0,5 d |
| M0-08 | Docs iniciais: README, PRODUCT, ROADMAP, ARCHITECTURE (esqueleto), AGENTS, TESTING | Base documental | 1 d |
| M0-09 | Convenções: conventional commits, PR template, branch protection, issue templates | Fluxo de contribuição | 0,5 d |
| M0-10 | Regra de fronteira de imports no ESLint | `core` permanece puro | 0,5 d |

**Gate G0**

- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` verdes no CI.
- `docker compose up` sobe app + Postgres; healthcheck responde.
- README explica como rodar em < 5 comandos.
- `core` sem imports proibidos (teste de lint).

---

## 5. Fase 1 — Dicionário e viabilidade

**Objetivo:** produzir os artefatos lexicais versionados e responder com dados reais: o grafo de 5 letras é grande, conectado e rico o suficiente para o jogo?

### 5.1 Pipeline

```
fonte bruta (br.ispell e/ou alternativa licenciada)
  → snapshot imutável + checksum
  → UTF-8 / NFD / remoção de diacríticos / lowercase / ç→c
  → validação [a-z]{4,7} (foco em 5)
  → dedupe por forma normalizada + escolha da grafia canônica
  → filtros (nomes próprios, siglas, hífen, estrangeirismos, ofensivas)
  → classificação accepted / puzzle / preferred
  → artefatos por comprimento + manifest + checksums
  → índice de vizinhança
  → relatório de viabilidade
```

| ID | Tarefa | Entregável | Esforço |
|---|---|---|---|
| M1-01 | Auditar fontes e licenças (br.ispell/IME-USP e alternativas); registrar atribuição | Decisão em `docs/LICENSES.md` | 2 d |
| M1-02 | Download, snapshot imutável e checksum da fonte | `data/sources/<fonte>/<data>/` | 1 d |
| M1-03 | Normalização (NFD, diacríticos, cedilha, charset) + testes | `normalize.py` + pytest | 2 d |
| M1-04 | Dedupe por forma normalizada + regra de grafia canônica | `dedupe.py` + relatório de colisões | 1 d |
| M1-05 | Filtros e listas de inclusão/exclusão versionadas | `filters/` + política editorial | 2 d |
| M1-06 | Frequência/familiaridade e separação accepted/puzzle/preferred | `classify.py` + amostra revisada | 3 d |
| M1-07 | Artefatos por comprimento + manifest + checksums | `data/dictionaries/v1/` | 1 d |
| M1-08 | Relatório de viabilidade: contagens, componentes, distâncias, memória, tempo | `docs/reports/DICTIONARY_VIABILITY.md` | 2 d |
| M1-09 | Testes de integridade dos artefatos (sem duplicatas, charset, checksum) | pytest | 1 d |
| M1-10 | Revisão editorial amostral (≈200 palavras, foco em pontas e caminhos) | Lista de ajustes aplicada | 2 d |

**Gate G1 (GO/NO-GO)**

Metas provisórias, a confirmar no primeiro spike:

- Maior componente de 5 letras com **≥ 5.000 formas normalizadas** e **≥ 60%** das palavras aceitas de 5 letras.
- **≥ 300 pares** (início, destino) de Puzzle Words com distância mínima entre 3 e 6; em ≥ 30% deles, mais de um caminho mínimo.
- Artefato de 5 letras **< 1 MB gzip**; carga < 300 ms em dispositivo móvel médio.
- Pipeline completo **< 5 min** e **< 1 GB RAM**.
- Relatório com limitações linguísticas e amostra de 50 desafios solucionáveis.

**Se NO-GO:** não avançar para a UI. Ações previstas: complementar a fonte lexical (outra lista com licença compatível), relaxar a familiaridade das palavras intermediárias com curadoria, ou reconsiderar o comprimento inicial. Registrar a decisão.

---

## 6. Fase 2 — Motor, solver e gerador

**Objetivo:** transformar o dicionário em um motor determinístico, testado e capaz de gerar desafios publicáveis.

| ID | Tarefa | Entregável | Esforço |
|---|---|---|---|
| M2-01 | Tipos, erros e contratos do motor | `src/core/**/types.ts` | 1 d |
| M2-02 | `normalizeWord`, `isAcceptedWord`, Hamming | Funções puras + testes | 0,5 d |
| M2-03 | Índice de vizinhança por padrões wildcard + loader | `WordIndex` + testes | 2 d |
| M2-04 | BFS, caminho mínimo, distância, alcançáveis | `bfs.ts` + testes | 2 d |
| M2-05 | Bidirectional BFS + benchmark comparativo | `bidirectional.ts` + relatório | 1 d |
| M2-06 | `countShortestPaths` por DP, com BigInt/cap | `paths.ts` + property tests | 1 d |
| M2-07 | Sessão: `validateMove`, `applyMove`, `undoMove`, `finishGame`, orçamento | `session.ts` + testes | 2 d |
| M2-08 | Pontuação (3/2/1 estrelas, assistida, perfeita) | `scoring.ts` + testes | 0,5 d |
| M2-09 | Dicas (posição, letra, próxima palavra, aviso de impossibilidade) | `hints.ts` + testes | 1 d |
| M2-10 | Dificuldade v0 + limite dinâmico | `difficulty.ts` + testes | 1 d |
| M2-11 | Gerador/validador CLI + 90 desafios | `scripts/puzzles/` + JSON | 2 d |
| M2-12 | Fixtures determinísticas + property-based tests | `tests/fixtures/` | 1 d |
| M2-13 | Benchmarks de tempo/memória (BFS, contagem, geração) | Relatório em `docs/GRAPH_ENGINE.md` | 1 d |

### 6.1 Regras que o motor deve encapsular

- Comparação sempre sobre a **forma normalizada**; acento/cedilha não é movimento. `avó` e `avô` são o mesmo nó.
- Jogada válida = mesma forma, exatamente 1 posição alterada, palavra aceita, partida ativa, movimentos disponíveis.
- Jogada inválida **não consome** movimento.
- Revisitar uma palavra anterior é permitido e consome movimento.
- No modo oficial, `undo` reverte a palavra mas **não devolve** o movimento consumido. No treino, devolve.
- O histórico registra ações (`move`, `undo`), não apenas o caminho final; o servidor reproduz a sequência.
- Vitória = todos os tabuleiros no destino. Derrota = orçamento esgotado sem vitória.
- `movesSpent` é monotônico no oficial; `movesRemaining = moveLimit - movesSpent`.

### 6.2 Contagem de caminhos mínimos

1. BFS da origem (`distS`) e do destino (`distT`).
2. `D = distS[destino]`; se infinito, contagem 0.
3. Ordenar nós por `distS`; para cada nó `v` com `distS[v] + distT[v] = D`, somar `count[u]` dos vizinhos `u` com `distS[u] + 1 = distS[v]`.
4. Usar `BigInt` para exatidão e limitar a serialização; para dificuldade, usar `log2(count + 1)`.

Nunca enumerar todos os caminhos.

### 6.3 Dificuldade v0

Features: distância mínima, `log2(caminhos mínimos + 1)`, fator de ramificação médio no caminho preferido, raridade das palavras intermediárias, proporção de becos sem saída, letras já corretas que precisam mudar e familiaridade das pontas. O resultado vira um score e uma faixa (fácil/normal/difícil). A função é versionada; a calibração real acontece em M5/M6 com dados de conclusão. **Não** classificar apenas por tamanho ou número de movimentos.

### 6.4 Gerador

- Amostra uma origem familiar, faz BFS limitado e seleciona destinos alcançáveis.
- Filtra: distância 3–6, pontas familiares, caminho com palavras razoavelmente comuns, sem exclusões editoriais, sem repetição recente.
- Pontua qualidade e dificuldade; deduplica por par e por conjunto de palavras.
- Saída inclui puzzle público + solução privada + features + versões (gerador, dicionário, regras).
- CLI reproduzível por seed; revisão humana amostral; aprovação antes do agendamento.
- Nenhum LLM participa da geração ou da execução: o gerador é determinístico a partir do grafo e das listas editoriais.

**Gate G2**

- 90 desafios Classic gerados e validados, sem palavras proibidas, todos solucionáveis dentro do limite.
- Distribuição de dificuldade coerente; ≥ 20% revisados manualmente.
- Geração reproduzível pela mesma seed; benchmarks registrados.
- Testes do motor com cobertura ≥ 90% em `src/core`.

---

## 7. Fase 3 — Fatia vertical jogável

**Objetivo:** provar a experiência principal (jogar, entender, desfazer, recarregar) antes de conectar banco e auth.

| ID | Tarefa | Entregável | Esforço |
|---|---|---|---|
| M3-01 | Tokens, temas claro/escuro, fontes (Space Grotesk/Inter), logotipo | `docs/DESIGN_SYSTEM.md` + CSS | 1,5 d |
| M3-02 | Layout base, seletor de modos, landing, navegação | Rotas e shell | 1 d |
| M3-03 | Board, tiles, histórico, destino fixo | Componentes acessíveis | 2 d |
| M3-04 | Teclado virtual + físico + seleção de posição | Entrada completa | 2 d |
| M3-05 | Reducer + engine + feedback (flip, pop, shake) | Jogo funcional | 2 d |
| M3-06 | Undo/histórico + contadores (oficial vs treino) | Regras visíveis | 1 d |
| M3-07 | Persistência IndexedDB + retomada após recarregar | Progresso local | 1 d |
| M3-08 | Tutorial de 30 s + página “Como jogar” | Onboarding | 1 d |
| M3-09 | Acessibilidade, `prefers-reduced-motion` e som opcional (off por padrão) | Navegação por teclado, aria-live | 1 d |
| M3-10 | Testes de componentes + E2E local com fixtures | Cobertura de UI | 1 d |

**Gate G3**

- Jogar 10 desafios de fixture do início ao fim, incluindo vitória, derrota e palavra inválida.
- Recarregar a página e retomar a partida no mesmo estado.
- Jogar integralmente por teclado físico e virtual; mobile e desktop.
- Sem erros no console; animações respeitam reduced motion.
- Lighthouse local ≥ 90 em performance, acessibilidade e boas práticas na tela de jogo.

---

## 8. Fase 4 — Plataforma diária

**Objetivo:** transformar a demo em produto diário: banco, API, sessões, arquivo, estatísticas, compartilhamento e admin mínimo.

| ID | Tarefa | Entregável | Esforço |
|---|---|---|---|
| M4-01 | Migrações + schema + índices + constraints | `supabase/migrations/` | 2 d |
| M4-02 | RLS + roles + isolamento do service role | Políticas testadas | 2 d |
| M4-03 | Import/seed de dicionário e puzzles + schedules | Seed reproduzível | 1 d |
| M4-04 | API diária + timezone America/Sao_Paulo + cache CDN | `GET /api/puzzles/daily` | 1 d |
| M4-05 | Guest auth/sessão + rate limiting | Sem cadastro, com RLS | 2 d |
| M4-06 | API de partidas: criar, mover, desfazer | `POST /api/games...` | 2 d |
| M4-07 | Finish + replay server-side + idempotência | Resultado confiável | 2 d |
| M4-08 | Archive API/UI + estados + retomada | Calendário mensal | 2 d |
| M4-09 | Estatísticas + streak + compartilhamento | Texto/Web Share | 2 d |
| M4-10 | Admin mínimo: role + MFA, calendário, publicar, solver, reports | Painel protegido | 3 d |
| M4-11 | `word_reports` + fila de revisão | Correções da comunidade | 1 d |
| M4-12 | Testes de integração, RLS e E2E | CI completa | 2 d |

**Gate G4**

- Fluxo completo em staging: visitante abre o diário, joga, desfaz, finaliza, vê estatísticas e compartilha.
- Nenhuma resposta pública contém solução, caminho ou desafio futuro.
- Testes provam que um usuário não lê sessões/movimentos de outro e que `puzzle_solutions` é inacessível ao cliente.
- Virada de data testada com relógio controlado; `finish` e `sync` são idempotentes.
- Admin publica/despublica e a alteração reflete no diário e no arquivo.

### 8.1 Modelo de dados mínimo

| Tabela | Campos-chave | Regras |
|---|---|---|
| `profiles` | `id`, `display_name`, `locale`, `theme`, `is_guest`, `created_at` | 1:1 com `auth.users` |
| `profile_guest_links` | `guest_profile_id`, `profile_id`, `merged_at` | Merge idempotente guest → conta |
| `dictionaries` | `version`, `source`, `license`, `checksum`, `word_count` | Versão imutável |
| `puzzles` | `id`, `number`, `mode`, `letters`, `difficulty`, `optimal_moves`, `move_limit`, `dictionary_version`, `rules_version`, `status` | Solução nunca aqui |
| `puzzle_boards` | `puzzle_id`, `board_index`, `start_word`, `target_word` | Suporta Double |
| `puzzle_schedules` | `puzzle_id`, `mode`, `publish_date`, `status` | `unique(mode, publish_date)` |
| `puzzle_solutions` | `puzzle_id`, `board_index`, `shortest_path`, `shortest_distance`, `path_count`, `features` | RLS: negado a clientes |
| `game_sessions` | `id`, `client_session_id`, `profile_id`, `puzzle_id`, `mode`, `scope`, `status`, `moves_spent`, `move_limit`, `hints_used`, `result`, `score`, `assisted`, `started_at`, `finished_at` | 1 sessão oficial por jogador/puzzle; `client_session_id` único por perfil |
| `game_moves` | `session_id`, `seq`, `kind`, `from_word`, `to_word`, `changed_index` | Ordem única por sessão |
| `user_statistics` | `profile_id`, `mode`, `scope`, `games_*`, `perfect_wins`, `current_streak`, `longest_streak` | `scope`: daily/archive/practice |
| `word_reports` | `word`, `normalized`, `kind`, `message`, `status`, `reviewed_by` | Fila editorial |
| `admin_audit_log` | `actor_id`, `action`, `entity`, `payload`, `created_at` | Somente leitura |

**Regras de escopo e sequência:** a sequência diária considera apenas sessões oficiais do Classic concluídas no dia (America/Sao_Paulo). Sessões de arquivo e de treino não restauram nem alteram a sequência. A primeira sessão oficial de cada jogador/puzzle é imutável; repetições viram treino. Estatísticas de arquivo usam `scope = 'archive'` e não se misturam às diárias.

Índices obrigatórios: `puzzle_schedules(mode, publish_date)`, `game_sessions(profile_id, created_at)`, `game_moves(session_id, seq)`, `puzzles(status, mode)`. Unicidade parcial para a primeira tentativa oficial.

### 8.2 API

| Endpoint | Auth | Regra crítica |
|---|---|---|
| `GET /api/puzzles/daily?mode=classic` | pública | Só o desafio do dia; sem solução; cache até a virada |
| `GET /api/puzzles/archive?month=YYYY-MM&mode=` | pública/sessão | Apenas datas ≤ hoje |
| `GET /api/puzzles/:id` | pública | Apenas publicado e não futuro |
| `POST /api/puzzles/practice` | sessão | Nunca usa desafio futuro agendado |
| `POST /api/games` | sessão | Idempotency-Key; oficial vs treino |
| `GET /api/games/:id` | dono | Sem dados de solução |
| `POST /api/games/:id/moves` | dono | Revalida no servidor; inválida não consome |
| `POST /api/games/:id/undo` | dono | Oficial não devolve movimento |
| `POST /api/games/:id/hint` | dono | Registra uso; Perfect não permite |
| `POST /api/games/:id/finish` | dono | Replay completo; idempotente |
| `GET /api/statistics` | sessão | Escopos separados |
| `POST /api/word-reports` | sessão | Rate limit |
| `POST /api/profile/sync` | sessão | Merge idempotente guest → conta |
| `/api/admin/*` | admin | Role + auditoria; nunca no bundle público |

Envelope padrão: `{ data }` ou `{ error: { code, message, details? } }`. Contratos Zod ficam em `src/server/validation` e geram os tipos usados pelo cliente.

---

## 9. Fase 5 — Modos e dicas

| ID | Tarefa | Entregável | Esforço |
|---|---|---|---|
| M5-01 | Dicas integradas (servidor, registro, UI, aviso de impossibilidade) | 4 tipos funcionando | 2 d |
| M5-02 | Perfect Switch (limite exato, sem dicas) | Modo completo | 1 d |
| M5-03 | Infinite Switch (letras, dificuldade, limite, dicas) | Treino completo | 2 d |
| M5-04 | Double Switch (dois tabuleiros, orçamento compartilhado) | Modo completo | 3 d |
| M5-05 | Feature flags + estatísticas por modo | Ativação controlada | 1 d |
| M5-06 | Calibração inicial de dificuldade com dados de teste | Ajustes versionados | 1 d |
| M5-07 | E2E de cada modo + regressão do Classic | Suíte ampliada | 1 d |

**Gate G5**

- Perfect rejeita o movimento excedente e não oferece dicas.
- Infinite não consome desafios futuros nem altera streak.
- Double encerra corretamente ao resolver os dois tabuleiros ou esgotar o orçamento.
- Dicas nunca revelam o caminho completo antes de derrota/desistência.
- Estatísticas separam modos e escopos.

---

## 10. Fase 6 — Lançamento

| ID | Tarefa | Entregável | Esforço |
|---|---|---|---|
| M6-01 | Auth Google + magic link + linking/reconciliação | Conta opcional | 3 d |
| M6-02 | PWA: manifest, service worker, offline, fila de sync | Instalável e offline | 3 d |
| M6-03 | Analytics tipado + consentimento | Eventos do PRD | 1,5 d |
| M6-04 | Performance: budgets, Lighthouse CI, worker se necessário | Metas do PRD verificadas | 2 d |
| M6-05 | Auditoria de acessibilidade + correções | axe sem críticos | 1 d |
| M6-06 | SEO, metadata, OG images sem spoiler | Landing indexável | 1 d |
| M6-07 | 90 dias gerados, revisados e agendados | Calendário editorial | 2 d |
| M6-08 | Deploy + monitoramento + backup/restore testado | Produção | 2 d |
| M6-09 | Privacidade, termos e licenças | Páginas legais | 1 d |
| M6-10 | Checklist de lançamento, smoke e rollback | Runbook | 1 d |

**Gate G6**

- 90 dias de desafios aprovados e agendados; nenhum dia vazio.
- Conta convidada vinculada sem duplicar partidas/estatísticas.
- Offline: abrir, jogar e sincronizar ao voltar; nenhum desafio futuro em cache.
- Metas: LCP < 2,5 s (p75), INP < 200 ms (p75), CLS < 0,1; feedback local < 100 ms.
- Sem vulnerabilidades críticas de RLS; admin com MFA e auditoria.
- Backup/restore ensaiado; rollback documentado.

---

## 11. Fase 7 — Expansão (pós-lançamento)

Ordem sugerida, guiada por retenção e feedback:

1. **Long Switch** (6–7 letras) — pipeline já suporta; validar grafo e dificuldade.
2. **Marathon Switch** — sessão com múltiplos puzzles; destino vira início.
3. **Speed Switch** — cronômetro, recordes, anti-cheat.
4. **Conquistas** — poucas e significativas, sem inflar a UI.
5. **Rankings** — só com integridade adicional.
6. **Desafios personalizados** — compartilháveis.
7. **i18n** e eventual app nativo.

Não iniciar M7 antes de G6 e de dados reais de retenção.

---

## 12. Estrutura de diretórios alvo

```
TypeSwitch/
├─ src/
│  ├─ app/
│  │  ├─ (marketing)/page.tsx
│  │  ├─ play/[mode]/page.tsx
│  │  ├─ archive/page.tsx
│  │  ├─ statistics/page.tsx
│  │  ├─ how-to-play/page.tsx
│  │  ├─ admin/...
│  │  └─ api/...
│  ├─ components/
│  │  ├─ ui/...
│  │  └─ brand/...
│  ├─ features/
│  │  ├─ game/{components,hooks,state,persistence}/
│  │  ├─ archive/
│  │  ├─ statistics/
│  │  ├─ auth/
│  │  └─ admin/
│  ├─ core/
│  │  ├─ dictionary/{normalize,loader,index}.ts
│  │  ├─ graph/{neighbors,bfs,bidirectional,paths,difficulty}.ts
│  │  ├─ engine/{types,rules,moves,session,scoring,hints}.ts
│  │  └─ puzzles/{generator,validator}.ts
│  ├─ server/
│  │  ├─ db/{client,repositories}/
│  │  ├─ services/{puzzles,games,statistics,reports,profiles}/
│  │  ├─ auth/
│  │  └─ validation/
│  └─ lib/{supabase,analytics,share,env,idempotency}/
├─ scripts/
│  ├─ dictionary/*.py
│  └─ puzzles/*.ts
├─ data/
│  ├─ sources/
│  ├─ dictionaries/v1/
│  └─ puzzles/
├─ supabase/migrations/
├─ tests/{unit,integration,e2e,fixtures}/
├─ docs/
│  └─ reports/
├─ public/
├─ AGENTS.md
├─ Dockerfile
├─ docker-compose.yml
└─ package.json
```

---

## 13. Motor: contratos e algoritmos

### 13.1 Contratos principais

```ts
export type NormalizedWord = string;

export interface WordDictionary {
  version: string;
  letters: number;
  accepted: ReadonlySet<NormalizedWord>;
  puzzle: ReadonlySet<NormalizedWord>;
  preferred: ReadonlySet<NormalizedWord>;
  display(word: NormalizedWord): string;
}

export interface Board {
  index: number;
  start: NormalizedWord;
  target: NormalizedWord;
}

export interface Puzzle {
  id: string;
  number: number;
  mode: GameMode;
  letters: number;
  boards: Board[];
  moveLimit: number;
  difficulty: Difficulty;
  dictionaryVersion: string;
  rulesVersion: string;
}

export interface GameState {
  sessionId: string;
  puzzle: Puzzle;
  boards: BoardState[];
  currentBoard: number;
  movesSpent: number;
  hintsUsed: number;
  history: GameAction[];
  status: 'active' | 'won' | 'lost' | 'abandoned';
}

export type MoveError =
  | 'GAME_NOT_ACTIVE'
  | 'INVALID_LENGTH'
  | 'SAME_WORD'
  | 'MULTIPLE_CHANGES'
  | 'NOT_IN_DICTIONARY'
  | 'NO_MOVES_LEFT'
  | 'MODE_RULE';
```

### 13.2 Normalização

```ts
export function normalizeWord(input: string): NormalizedWord {
  return input
    .trim()
    .toLowerCase()
    .replace(/ç/g, 'c')
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
}
```

- Validar `/^[a-z]{4,7}$/` conforme o comprimento do puzzle.
- A grafia canônica é escolhida por frequência (desempate lexical) e armazenada no artefato.
- A UI exibe a canônica; a digitação é normalizada antes da validação.

### 13.3 Índice de vizinhança

Para cada palavra de `n` letras, gerar `n` padrões com `*` (`*ANTO`, `C*NTO`, ...). `Map<pattern, word[]>`. Vizinhos de `w` = união dos buckets dos padrões de `w`, excluindo `w`, filtrando por Hamming = 1 (proteção contra colisões). Custo de memória `O(n × V)`; para 5 letras é aceitável no servidor/geração. O cliente do MVP **não** baixa esse índice.

### 13.4 Busca e contagem

- BFS padrão para distância e caminho mínimo.
- Bidirectional BFS quando o benchmark mostrar ganho; expandir sempre o lado menor.
- Contagem por DP sobre distâncias, conforme 6.2.
- Toda função é pura em relação ao grafo; cache LRU por comprimento no servidor.

### 13.5 Hints

- **Posição:** índice que participa de algum caminho mínimo restante.
- **Letra:** letra possível na posição escolhida.
- **Próxima palavra:** próximo nó de um caminho mínimo a partir do estado atual, priorizando `preferred`.
- **Impossível:** se `distância(atual, destino) > movimentos restantes`, alertar.
- Registrar tipo e custo; Perfect não permite; caminho completo só após derrota/desistência.

### 13.6 Performance

- Feedback de jogada local < 100 ms com `Set` + Hamming.
- Dicas server-side com cache; se offline, indisponíveis no MVP.
- Carregar dicionário sob demanda por comprimento; nunca o grafo inteiro no primeiro paint.
- Web Worker apenas se benchmarks indicarem; não antecipar.

---

## 14. Pipeline do dicionário e política editorial

- **Fontes:** br.ispell/IME-USP como candidata inicial; auditar licença antes de usar. Alternativas devem ter licença compatível com distribuição comercial e atribuição documentada.
- **Normalização:** NFD, remoção de diacríticos, `ç→c`, lowercase, apenas `[a-z]`.
- **Deduplicação:** uma forma normalizada = um nó; escolher grafia canônica; registrar colisões (`avó/avô`).
- **Accepted:** jogadas permitidas. **Puzzle:** pontas de desafios oficiais. **Preferred:** caminhos recomendados. Uma palavra aceita não é automaticamente Puzzle Word.
- **Exclusões iniciais:** nomes próprios, marcas, siglas, abreviações, hífen/espaço, estrangeirismos não incorporados, grafias incorretas.
- **Política de ofensivas/arcaicas:** não selecionar como pontas; aceitação como intermediária definida em documento e lista versionada.
- **Versionamento:** cada release do dicionário tem versão, checksum, origem, licença e contagem. Desafios publicados ficam presos à versão usada.
- **Correções:** `word_reports` → revisão admin → nova versão; nunca alterar retroativamente um puzzle existente.
- **Relatório:** contagens por comprimento, componentes, maiores componentes, distribuição de distâncias, exemplos, memória, tempo e limitações.

---

## 15. Testes e qualidade

| Camada | Ferramenta | Cobertura mínima |
|---|---|---|
| Unitário (core) | Vitest | ≥ 90% em `src/core` |
| Property-based | fast-check | Invariantes de caminho, contagem e normalização |
| Componentes | Testing Library + Vitest | Fluxos críticos do board/teclado |
| Integração | Vitest + Postgres/Supabase local | RLS, migrations, APIs, idempotência |
| E2E | Playwright | Fluxos do PRD com fixtures |
| Pipeline | pytest | Normalização, dedupe, artefatos |
| Performance | Lighthouse CI + benches | Metas do PRD |
| Acessibilidade | axe + testes manuais | Sem críticos |

Invariantes obrigatórios:

- Normalização é idempotente.
- Todo caminho retornado é válido e tem comprimento = distância.
- Se há caminho, `countShortestPaths ≥ 1`.
- Jogada inválida nunca incrementa `movesSpent`.
- `undo` oficial não devolve movimento; treino devolve.
- Replay server-side reproduz o mesmo resultado do cliente.
- Nenhum endpoint público retorna solução ou desafio futuro.

Fixtures determinísticas: dicionário mini (≈ 50 palavras) e 10 puzzles cobrindo vitória, derrota, beco sem saída, múltiplos caminhos, acentos e Double. Testes nunca dependem do desafio real do dia.

---

## 16. CI/CD e ambientes

| Ambiente | Banco | Uso |
|---|---|---|
| Local | Postgres via Docker + Supabase CLI | Desenvolvimento e migrations |
| Preview | Supabase de preview | PRs e E2E |
| Produção | Supabase gerenciado | Usuários reais |

Pipeline de PR: install → lint → typecheck → unit → build → integration (Postgres service) → E2E smoke → Lighthouse (quando aplicável). Merge bloqueado se vermelho. Main faz deploy de preview; tags fazem release com migrations aplicadas e smoke de produção. Segredos nunca no repositório; rotação documentada.

---

## 17. Riscos e mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| Licença do dicionário incompatível | Bloqueia o produto | Auditar antes do M1 avançar; ter alternativa licenciada; registrar em `LICENSES.md` |
| Cobertura insuficiente de 5 letras | Jogo inviável | Gate G1 com números; complementar fonte; ajustar comprimento |
| Grafo fragmentado ou sem caminhos interessantes | Desafios ruins | Relatório de componentes/distâncias; curadoria; gerador com filtros |
| Índice grande demais para o cliente | Performance mobile | Validar por `Set`; dicas no servidor; worker só se necessário |
| Complexidade de RLS/Supabase | Vazamento de dados | Testes de políticas; service role isolado; revisão de segurança |
| Escopo de modos | Atraso | MVP = Classic; M5 só após G4; feature flags |
| Trapaça | Ranking injusto | Replay server-side; não prometer invulnerabilidade; rankings só depois |
| Offline/sync com conflitos | Perda de progresso | Idempotência; primeira tentativa imutável; fila com retry |
| Conteúdo ofensivo | Risco editorial | Listas de exclusão, revisão amostral, reports |
| Design genérico | Baixa diferenciação | Tokens e identidade no M3; testar com usuários |
| Dependência de serviços gerenciados | Custo/lock-in | Caminho Docker/Postgres documentado desde M0 |

---

## 18. Definição de pronto (DoD)

Uma tarefa só termina quando:

- Código tipado, sem `any` injustificado, lint e typecheck verdes.
- Testes unitários/integração adicionados ou atualizados.
- Contratos de API e schemas validados.
- Migração de banco reversível e testada.
- Documentação afetada atualizada (`docs/` e `AGENTS.md`).
- Acessibilidade e `prefers-reduced-motion` considerados em UI.
- Nenhum mock permanente no caminho real do jogo.
- Feature flag quando o comportamento é arriscado.
- Sem regressão de performance além do orçamento.

### 18.1 Documentação obrigatória

| Documento | Criado em | Conteúdo mínimo |
|---|---|---|
| `README.md` | M0 | Visão, status, como rodar e links |
| `docs/PRODUCT.md` | M0 | PRD canônico |
| `docs/ROADMAP.md` | M0 | Este plano, atualizado a cada gate |
| `docs/ARCHITECTURE.md` | M0/M2 | Decisões, fronteiras, fluxo de dados |
| `docs/GAME_RULES.md` | M2 | Regras, modos, pontuação, undo |
| `docs/DICTIONARY.md` | M1 | Fontes, pipeline, normalização, política editorial |
| `docs/GRAPH_ENGINE.md` | M2 | Índice, BFS, contagem, dificuldade, benchmarks |
| `docs/DESIGN_SYSTEM.md` | M3 | Tokens, tipografia, componentes, motion |
| `docs/DATABASE.md` | M4 | Schema, RLS, índices, migrações |
| `docs/API.md` | M4 | Contratos, erros, idempotência, segurança |
| `docs/DEPLOYMENT.md` | M6 | Ambientes, Docker, deploy, rollback |
| `docs/TESTING.md` | M0/M6 | Estratégia, fixtures, CI, performance |
| `docs/LICENSES.md` | M1 | Fontes, licenças, atribuição e transformações |
| `AGENTS.md` | M0 | Arquitetura, padrões, regras de negócio e testes |

---

## 19. Primeiros 10 dias (acionável)

- [ ] **Dia 1:** M0-01 a M0-03 — bootstrap Next.js, TS strict, pnpm, estrutura de pastas.
- [ ] **Dia 2:** M0-04 a M0-06 — Vitest, Playwright, CI, Docker + compose.
- [ ] **Dia 3:** M0-07 a M0-10 — env, docs, convenções, fronteira de imports.
- [ ] **Dia 4:** M1-01/M1-02 — auditar licença, baixar e congelar a fonte.
- [ ] **Dia 5:** M1-03 — normalização + testes; medir palavras de 5 letras.
- [ ] **Dia 6:** M1-04/M1-05 — dedupe, grafia canônica, filtros iniciais.
- [ ] **Dia 7:** M1-06 — separar accepted/puzzle/preferred e revisar amostra.
- [ ] **Dia 8:** M2-03/M2-04 — índice + BFS; primeiros componentes e distâncias.
- [ ] **Dia 9:** M1-08 — relatório de viabilidade v0; decidir GO/NO-GO.
- [ ] **Dia 10:** M2-11 — gerar 20 desafios, validar manualmente e registrar aprendizados.

> Se o Dia 9 indicar NO-GO, o Dia 10 vira plano de correção do dicionário — não UI.

---

## 20. Decisões pendentes

| Decisão | Recomendação | Precisa antes de |
|---|---|---|
| Fonte lexical e licença | Auditar br.ispell; escolher fonte com licença compatível e atribuição | M1-01 |
| Auth de convidado | Supabase Anonymous Sign-In + linking | M4-05 |
| Hospedagem principal | Vercel + Supabase; manter Docker funcional | M0-06 |
| Analytics | PostHog com consentimento e eventos tipados | M6-03 |
| Meta do Gate G1 | Aprovar os números provisórios ou ajustar após o spike | M1-08 |
| Escopo do MVP público | Classic + archive + stats + share + Perfect; Infinite/Double implementados em M5, liberados por flag após estabilização | M5 |
| Identidade visual | Refinar paleta/tipografia do PRD com protótipo no M3 | M3-01 |
| Domínio e marca | Definir antes do SEO/OG | M6-06 |

---

## 21. Rastreabilidade PRD → plano

| Requisito do PRD | Onde é entregue |
|---|---|
| Mecânica, regras, undo, pontuação | M2 (motor) + M3 (UI) |
| Dicionário, acentos, vocabulários, reports | M1 + M4-11 |
| Desafios diários, fuso, 90 dias | M2 (geração) + M4-04 + M6-07 |
| Arquivo e estados | M4-08 |
| Estatísticas, streak, compartilhamento | M4-09 |
| Hints | M2-09 + M5-01 |
| Perfect, Infinite, Double | M5 |
| Long, Marathon, Speed, conquistas | M7 |
| Auth opcional e linking | M6-01 |
| PWA e offline | M6-02 |
| Segurança, RLS, anti-cheat | M4-02, M4-07, M6-08 |
| Analytics | M6-03 |
| Performance e acessibilidade | M3-09, M6-04, M6-05 |
| Documentação obrigatória | M0, atualizada em todas as fases |
| Execução local e Docker | M0-06, M6-08 |

---

## 22. Fora de escopo do MVP

Rankings públicos, conquistas, Marathon, Speed, Long, desafios personalizados, i18n, app nativo, notificações push, temas cosméticos e monetização. Nada disso bloqueia o lançamento do Classic.
