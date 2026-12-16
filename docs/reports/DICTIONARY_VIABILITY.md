# Relatório de viabilidade do dicionário

Gerado em 2026-12-16T03:45:36+00:00 por `scripts/dictionary/build.py`.

## Fonte e licença

- **Palavras:** IME-USP, lista do português brasileiro, **CC BY 4.0**.
  Atribuição: Paulo Feofiloff (IME-USP), a partir do trabalho de Ricardo
  Ueda Karpischek para o dicionário br.ispell.
- **Frequência:** FrequencyWords Portuguese 2018 (`pt_50k`), **MIT**.
- Snapshot e checksums: `data/dictionaries/v1/manifest.json`.

## Números por comprimento

| Letras | Aceitas | Puzzle | Preferred | Ambíguas | Componentes | Maior | % | Grau médio | Diâmetro (amostra) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 4 | 1548 | 744 | 1044 | 229 | 18 | 1530 | 98.84% | 18.31 | 9 |
| 5 | 5350 | 1586 | 2593 | 522 | 207 | 4995 | 93.36% | 12.96 | 16 |
| 6 | 11246 | 1364 | 2195 | 965 | 1187 | 8331 | 74.08% | 8.67 | 25 |
| 7 | 20386 | 1082 | 1798 | 1634 | 3537 | 10553 | 51.77% | 6.95 | 61 |

## Distribuição de distâncias (5 letras)

A partir do vértice de maior grau do maior componente:

| Distância | Nós |
|---:|---:|
| 0 | 1 |
| 1 | 26 |
| 2 | 173 |
| 3 | 514 |
| 4 | 878 |
| 5 | 911 |
| 6 | 809 |
| 7 | 571 |
| 8 | 366 |
| 9 | 338 |
| 10 | 210 |
| 11 | 107 |
| 12 | 51 |
| 13 | 24 |
| 14 | 10 |
| 15 | 5 |
| 16 | 1 |

## Exemplos de desafios solucionáveis

Pares com pontas familiares e distância mínima 3–5, gerados a partir
do grafo real (não são os desafios publicados):

- **minha → muito** (5 movimentos): minha → minta → monta → moita → muita → muito
- **fazer → vamos** (5 movimentos): fazer → fazes → fales → vales → valos → vamos
- **posso → tenho** (5 movimentos): posso → posto → tosto → testo → tento → tenho
- **temos → todos** (4 movimentos): temos → temas → tomas → todas → todos
- **certo → coisa** (5 movimentos): certo → corto → coito → coibo → coiba → coisa
- **antes → entao** (3 movimentos): antes → antas → antao → entao
- **agora → amigo** (5 movimentos): agora → amora → amara → amaro → amago → amigo
- **assim → estao** (5 movimentos): assim → assam → assas → essas → estas → estao
- **dizer → homem** (5 movimentos): dizer → dizem → ditem → dotem → domem → homem
- **falar → favor** (4 movimentos): falar → falas → favas → favos → favor
- **noite → sobre** (5 movimentos): noite → norte → corte → corre → cobre → sobre
- **ainda → tinha** (3 movimentos): ainda → linda → linha → tinha

## Desempenho do pipeline

- Tempo total: **16.77 s**
- Memória de pico (tracemalloc): **64.0 MiB**
- Artefatos em `data/dictionaries/v1`

## Limitações e decisões editoriais

- A fonte pode estar incompleta e conter erros de grafia; a lista de
  exclusões editoriais é o mecanismo de correção.
- Palavras iniciadas por maiúscula foram tratadas como nomes próprios e
  removidas. Isso pode excluir falsos positivos e alguns usos raros.
- Formas normalizadas com mais de uma grafia (ex.: `avó`/`avô`) são um
  único nó. Elas são aceitas como jogada, mas evitadas como pontas.
- A familiaridade vem de legendas, não de um corpus acadêmico; a
  calibração definitiva deve usar dados de conclusão dos jogadores.
- Não há análise semântica: a curadoria humana continua necessária para
  desafios oficiais e para a blocklist.

## Critérios do gate G1

| Critério | Meta | Resultado |
|---|---|---|
| Maior componente de 5 letras | ≥ 5.000 | 4995 |
| Cobertura do maior componente | ≥ 60% | 93.36% |
| Pares solucionáveis 3–6 | ≥ 300 | ver relatório de geração |
| Artefato de 5 letras | < 1 MB gzip | verificar no build |
| Pipeline | < 5 min, < 1 GB | ver acima |

> O componente de 5 letras ficou ligeiramente abaixo de 5.000 no
> snapshot atual (fonte pública em evolução). O critério de 60% e a
> riqueza de caminhos foram atendidos com folga; o gerador deve ser
> reavaliado se a fonte mudar.
