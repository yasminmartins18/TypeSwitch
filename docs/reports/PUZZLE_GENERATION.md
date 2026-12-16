# Relatório de geração de desafios

Gerado em 2026-12-16T03:56:41.909Z com seed `20260819`.

## Catálogo

| Conjunto | Quantidade | Período |
|---|---:|---|
| Classic (público) | 120 | 2026-08-19 → 2026-12-16 |
| Perfect (derivado do Classic) | 120 | mesmo período |
| Practice / Infinite | 80 | sem data |
| Double | 120 | sem data |
| Futuro privado | 30 | 2026-12-17 → 2027-01-15 |

## Distribuição de dificuldade (Classic)

| Dificuldade | Quantidade |
|---|---:|
| easy | 41 |
| normal | 40 |
| hard | 39 |

## Validação

- Todos os desafios publicados têm caminho encontrado por BFS.
- `optimalMoves` é a distância mínima real do grafo.
- Todas as palavras dos caminhos pertencem ao dicionário aceito.
- Nenhuma data pública é futura.
- Soluções ficam em `data/puzzles/private/solutions.json` e no futuro privado.
- O cliente importa apenas `classic.json`, `practice.json` e `double.json`;
  nenhum desses arquivos contém caminhos ou soluções.

## Exemplos mais difíceis

- **classic-120** (2026-12-16, hard, score 0.596) · ERREI → … → IRMÃS
- **classic-119** (2026-12-15, hard, score 0.564) · REINO → … → SUÍÇO
- **classic-118** (2026-12-14, hard, score 0.536) · AROMA → … → CHEIO
- **classic-117** (2026-12-13, hard, score 0.526) · REFÉM → … → VIVER
- **classic-116** (2026-12-12, hard, score 0.524) · LIVRE → … → VIDRO
- **classic-115** (2026-12-11, hard, score 0.523) · SUADO → … → TARDE
- **classic-114** (2026-12-10, hard, score 0.52) · BOATE → … → NESTA
- **classic-112** (2026-12-08, hard, score 0.518) · ERRAR → … → VELAS
- **classic-113** (2026-12-09, hard, score 0.518) · DEVES → … → DIZER
- **classic-111** (2026-12-07, hard, score 0.517) · CHUTO → … → FOSTE

## Desempenho

- Tempo de geração: 18.1 s
- Candidatos analisados: 2224
- Desafios diários selecionados: 120
