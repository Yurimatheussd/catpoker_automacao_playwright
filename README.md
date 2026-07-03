# 🃏 Cat Planning Poker — Playwright + Agentes de IA

Suíte de automação de testes em **Playwright + TypeScript puro** (sem BDD/Gherkin) para o [Cat Planning Poker](https://catpoker.discloud.app/), rodando contra a aplicação real em produção. Além da suíte, o projeto empacota um **kit de agentes de IA (Claude Code)** para exploração e criação de casos de teste — pensado para ser reaproveitado em qualquer outro projeto web, não só este.

> Projeto de portfólio: mostra tanto a automação "tradicional" (Page Object-ish, fixtures, testes multi-sessão para app em tempo real) quanto um fluxo de QA assistido por IA de ponta a ponta — explorar, documentar achado, escrever teste, triar bug, gerar release notes.

## Por que este projeto existe

O [Cat Planning Poker](https://github.com/Yurimatheussd/catPoker) é uma app real em produção (Node.js + Express + Socket.io, sem framework no front). Ela tem características que tornam o teste interessante:

- É **tempo real** (WebSocket) — sem requisição HTTP tradicional pra maioria das ações, então esperar por `networkidle` não funciona.
- **Sala é por sessão de socket, não por usuário** — testar "dois jogadores na mesma sala" exige múltiplos `BrowserContext` do Playwright rodando em paralelo dentro de um mesmo teste.
- **Roda contra produção real**, com limite de recursos compartilhado (só 5 salas simultâneas no total) — a suíte precisa ser desenhada pra não colidir com outros usuários nem com ela mesma.

Ver [`docs/AUTOMACAO.md`](docs/AUTOMACAO.md) para a referência completa de seletores, eventos de socket e regras de negócio usada para escrever os testes.

## Stack

- [Playwright](https://playwright.dev/) + TypeScript — sem `playwright-bdd`/Gherkin, specs puros em `tests/*.spec.ts`
- [Claude Code](https://claude.com/claude-code) — subagentes e skills para exploração e autoria de testes assistidas por IA

## Estrutura

```
tests/            specs Playwright (uma área funcional por arquivo)
support/
  locators.ts     mapa de seletores, agrupado por tela/componente
  pages/          Page Objects (LobbyPage, TablePage, ResultModal, ...) com a lógica de ação
  scenarios.ts    cenários multi-página/multi-jogador reaproveitados por 2+ specs
  fixtures.ts     fixtures customizadas (ex: players — sessão nomeada por jogador)
docs/             AUTOMACAO.md — referência de seletores/eventos/regras de negócio da app
reports/          saída dos agentes de IA: bugs/, exploratory/, release-notes/
.claude/
  agents/         subagentes: explorer, test-writer, bug-hunter, release-notes-writer, automation-bootstrapper
  skills/         skills que expõem os agentes como comandos (/explore, /write-tests, ...)
```

## Rodando a suíte

```bash
npm install
npx playwright install chromium

npm test              # suíte padrão (exclui @quota)
npm run test:headed   # mesma suíte, com browser visível
npm run test:smoke    # fluxo crítico, headed e devagar (slowMo) — bom pra demonstração
npm run test:quota    # testa o limite de 5 salas simultâneas — disruptivo, evite contra produção real
```

Por padrão os testes rodam contra `https://catpoker.discloud.app/`. Para apontar pra outro ambiente:

```bash
BASE_URL=http://localhost:3000 npm test
```

## O kit de agentes de IA

A parte pensada para ser **genérica e reaproveitável**: um conjunto de subagentes do Claude Code especializados em fases distintas do ciclo de QA, que qualquer projeto com Playwright pode copiar para dentro de `.claude/` e adaptar. Para um site totalmente novo (sem suíte nenhuma ainda), basta copiar `.claude/agents/automation-bootstrapper.md` + `.claude/skills/bootstrap-automation/` e rodar `/bootstrap-automation` — ele monta a estrutura (incluindo `docs/AUTOMACAO.md`) do zero.

| Skill | Agente | O que faz |
|---|---|---|
| `/bootstrap-automation` | `automation-bootstrapper` | Monta uma suíte do zero para **qualquer site novo**: dado uma URL (e login, se houver), faz o scaffold do projeto, explora o site real, e gera `support/locators.ts` + `support/pages/` + `docs/AUTOMACAO.md` + testes de smoke já passando. |
| `/explore` | `explorer` | Teste exploratório não roteirizado — concorrência, limites de campo, papéis com permissão diferente, dependências externas. Gera achados com evidência em `reports/exploratory/`. |
| `/write-tests` | `test-writer` | Escreve/atualiza specs Playwright reaproveitando `support/pages/*` e `support/locators.ts`, valida rodando a suíte antes de terminar. |
| `/bug-report` | `bug-hunter` | Tria falhas de teste e achados exploratórios contra as regras documentadas, decide o que é bug real vs. teste desatualizado vs. lacuna de doc, escreve relatório estruturado em `reports/bugs/`. |
| `/release-notes` | `release-notes-writer` | Resume um ciclo de testes (cobertura, resultado, bugs abertos/corrigidos) em `reports/release-notes/`, com recomendação clara de release. |

Fluxo típico: `/bootstrap-automation` cria a suíte inicial para um site novo → `/explore` encontra um comportamento estranho → `/bug-report` formaliza como bug ou `/write-tests` cobre com um teste regressivo → `/release-notes` fecha o ciclo resumindo tudo.

Cada agente lê primeiro `docs/AUTOMACAO.md` para entender o domínio antes de agir — trocar essa doc (mantendo a estrutura de seções) é o suficiente para portar o kit inteiro para outro app.

## App sob teste

- Aplicação: [catpoker.discloud.app](https://catpoker.discloud.app/)
- Código-fonte da aplicação: [github.com/Yurimatheussd/catPoker](https://github.com/Yurimatheussd/catPoker)

## Licença

[MIT](LICENSE)
