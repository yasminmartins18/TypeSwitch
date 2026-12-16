# TypeSwitch

**Uma letra muda tudo.**

Web app de desafios linguísticos diários em português brasileiro. O jogador transforma uma palavra inicial na palavra de destino alterando exatamente uma letra por movimento, sempre passando por palavras válidas do dicionário oficial.

```
CANTO → CANTA → MANTA → MENTA
```

## Status

Já é possível jogar no navegador. O Classic traz um desafio por dia, o Perfect exige o menor caminho e o Double divide os movimentos entre dois tabuleiros. No treino livre, há palavras de 4 a 7 letras.

O progresso e as estatísticas ficam no navegador. A validação remota das partidas ainda não está implementada.

## Como jogar localmente

Com Node.js 24 e pnpm 11, rode os comandos abaixo e abra [localhost:3000](http://localhost:3000).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Os dicionários e os desafios públicos já estão no repositório. Para conferir o projeto, rode `pnpm test`, `pnpm lint`, `pnpm typecheck` e `pnpm build`.

## Documentação

- [PRD v1.0](docs/PRODUCT.md) — visão, regras, modos, requisitos e arquitetura desejada.
- [Plano de implementação](docs/ROADMAP.md) — fases, tarefas, gates, riscos e próximos passos.

## Tecnologias

Next.js (App Router) · React · TypeScript · IndexedDB · Python (geração do dicionário) · Vitest · Playwright · pnpm

## Como contribuir

Leia o [plano de implementação](docs/ROADMAP.md) e o [PRD](docs/PRODUCT.md) antes de abrir uma PR.
