# Cat Planning Poker — Referência para Automação (Playwright)

Documento de apoio para escrever testes automatizados (Playwright) contra a aplicação Cat Planning Poker.

- **URL em produção:** https://catpoker.discloud.app/
- **Repositório da app:** https://github.com/Yurimatheussd/catPoker
- **Stack:** Node.js + Express + Socket.io no backend; HTML/CSS/JS puro no front-end (sem build, sem framework). Toda a UI é renderizada dinamicamente via JS a partir de eventos do socket — não há navegação por URL (é uma SPA de tela única, as "telas" são `<div>`s que recebem/perdem a classe `hidden`).

## ⚠️ Pontos importantes para os testes

1. **App é tempo real (WebSocket).** Toda mudança de estado (entrar na sala, votar, revelar, etc.) chega via evento `state` do Socket.io e re-renderiza o DOM. Não existe requisição HTTP tradicional para essas ações — esperar por `networkidle` não é confiável. Prefira esperar pelo elemento/texto resultante (`expect(locator).toBeVisible()`, `waitForSelector`, etc.).
2. **Sala é por sessão de socket, não por usuário.** Cada aba/contexto de navegador = uma conexão de socket = uma "pessoa" diferente. Para testar fluxos multiplayer (2+ pessoas na mesma sala), use múltiplos `BrowserContext`/páginas do Playwright (ver `support/fixtures.ts`, fixture `players`).
3. **Avatares e cartas usam imagens externas (cataas.com).** As fotos de gatinho são carregadas de `https://cataas.com/cat?...` em tempo real. Isso pode ser lento ou falhar dependendo da rede — há fallback visual (emoji 🐱) via classe `cat-fallback`, mas a imagem em si não é determinística (não dá pra fazer assert de "qual gato apareceu"). Evite snapshots visuais pixel-a-pixel dessas imagens; teste a estrutura/comportamento, não o conteúdo da foto.
4. **Estado do servidor é em memória.** Não há banco de dados. Reiniciar o servidor zera todas as salas. Os testes devem assumir que o estado começa vazio (ou criar suas próprias salas com nomes únicos por teste, para não colidir com salas de outras execuções — ver `withUniqueSuffix` em `support/pages/LobbyPage.ts`).
5. **Salas fecham automaticamente** quando o último jogador sai, ou após 30 minutos sem nenhuma atividade. Não é um cenário prático de testar diretamente (30 min é muito tempo), mas é bom saber que salas "somem" da lista nesses casos.

## Fluxo geral

```
Lobby (lista de salas)
  ├─ "+ Criar sala" → modal "Criar nova sala" → entra direto na mesa
  └─ "Entrar" numa sala existente → modal "Entrar na sala" (pede senha) → entra na mesa

Mesa (table-screen)
  ├─ Cadeiras aparecem em volta da mesa conforme jogadores entram
  ├─ Jogador (não espectador) escolhe uma carta → vota (oculto)
  ├─ Quando todos os jogadores sentados votaram → botão "Revelar" habilita
  ├─ "Revelar" → modal de Resultado abre automaticamente (média / consenso)
  ├─ "Nova rodada" → limpa os votos, fecha o resultado, todos votam de novo
  └─ "Sair da mesa" → volta para o Lobby
```

## Telas e seletores

> Todos os elementos abaixo existem no DOM o tempo todo; a visibilidade é controlada pela classe `hidden` (`display: none`). Prefira seletores por `id` — são estáveis e não vão mudar por motivos visuais. Ver `support/locators.ts` para o mapa completo já em código, e `support/pages/` para os Page Objects que os usam.

### 1. Lobby (`#lobby-screen`)

| Elemento | Seletor | Observação |
|---|---|---|
| Botão criar sala | `#create-room-btn` | Texto muda para "Limite de 5 salas" e fica `disabled` quando já existem 5 salas |
| Lista de salas | `#room-list` | Container; cada sala é um `.room-card` dentro dele |
| Card de uma sala | `.room-card` | Contém `.room-name`, `.room-count` ("N pessoa(s)") e um `<button>` "Entrar" |
| Mensagem de lista vazia | `#room-list-empty` | Visível só quando não há nenhuma sala |

Não há `data-testid` ou `id` único por sala na lista (o card é genérico). Para localizar uma sala específica, use texto: `page.locator('.room-card', { hasText: 'Nome da Sala' })`.

### 2. Modal "Criar sala" (`#create-room-modal`)

| Campo | Seletor |
|---|---|
| Nome da sala | `#create-room-name-input` |
| Senha da sala | `#create-room-password-input` |
| Seu nome | `#create-name-input` |
| Checkbox espectador | `#create-spectator-checkbox` |
| Erro de validação | `#create-room-error` |
| Botão confirmar | `#create-room-confirm-btn` |
| Botão fechar (X) | `[data-close-modal="create-room-modal"]` |

### 3. Modal "Entrar na sala" (`#join-room-modal`)

| Campo | Seletor |
|---|---|
| Título (mostra nome da sala) | `#join-room-title` |
| Seu nome | `#join-name-input` |
| Senha da sala | `#join-password-input` |
| Checkbox espectador | `#join-spectator-checkbox` |
| Erro de validação | `#join-room-error` |
| Botão confirmar | `#join-room-confirm-btn` |
| Botão fechar (X) | `[data-close-modal="join-room-modal"]` |

### 4. Mesa (`#table-screen`)

| Elemento | Seletor | Observação |
|---|---|---|
| Título com nome da sala | `#room-title` | Texto: `🃏🐱 {nome da sala}` |
| Botão "📊 Resultado" | `#show-result-btn` | Só aparece (sem `hidden`) depois que o modal de resultado foi fechado manualmente, com a rodada ainda revelada |
| Botão "🔄 Nova rodada" | `#reset-btn` | Oculto para espectadores |
| Botão "Sair da mesa" | `#leave-btn` | Sempre visível, volta pro lobby |
| Barra de espectadores | `#spectators-bar` | Oculta se não houver espectadores; texto "👀 Espectadores: nome1, nome2" |
| Mesa redonda / cadeiras | `#seats` | Container; cada cadeira é `.seat[data-player-id="<socketId>"]` |
| Botão "Revelar" | `#reveal-btn` | `disabled` até todos os jogadores sentados votarem; oculto para espectadores |
| Cartas para votar | `#cards .card` | 10 cartas: `0,1,2,3,5,8,13,21,?,☕` (ver detalhes abaixo) |

**Estrutura de uma cadeira (`.seat`)**:
- `[data-player-id]` = socket id do jogador (não previsível, pegar via `getAttribute` ou filtrar por `.name`)
- `.avatar` → foto do gatinho (`<img>` dentro de `.cat-photo`)
- `.name` → nome do jogador, com `" (você)"` anexado para o jogador do próprio navegador
- `.vote-badge` → aparece só quando o jogador votou; tem classe extra `.voted-check` (mostra "✓") antes de revelar, ou mostra o valor votado depois de revelado
- `.throw-btn` → botão "🧻" pra jogar bolinha de papel; só existe nas cadeiras de **outros** jogadores (não aparece na própria)
- Espectadores **não** aparecem como cadeira — só na `#spectators-bar`.

**Estrutura de uma carta (`#cards .card`)**:
- `<button>` com classe `card` (mais `selected` se for a carta escolhida pelo usuário atual, mais `red` se o naipe sorteado for ♥/♦)
- `.card-corner.card-corner-tl` e `.card-corner-br` → mostram o valor (ex: "5") + naipe
- `.card-photo` → foto do gatinho no centro
- `disabled` quando a rodada já foi revelada
- Não há `data-value`; para selecionar uma carta específica use texto: `page.locator('.card', { hasText: '5' })` (cuidado: o texto inclui o naipe também, mas `hasText` faz substring match, então funciona — `support/pages/TablePage.ts` já ancora a regex pra evitar colisão entre "3" e "13").

### 5. Modal de Resultado (`#result-modal`)

| Elemento | Seletor | Observação |
|---|---|---|
| Botão fechar (X) | `#result-close` | Fecha o modal, mas a rodada continua revelada |
| Resumo (média/consenso) | `#result-summary` | Texto "Média: X.X" ou "🎉 Consenso: X" ou "Sem valores numéricos..." (quando só `?`/`☕` foram votados) |
| Lista de votos | `#result-votes .vote-chip` | Um chip por jogador: "Nome: valor" |

Abre **automaticamente** quando alguém clica em "Revelar". Fecha clicando no X ou clicando fora da caixa (no overlay).

## Eventos do Socket.io (referência de backend)

Útil para entender o que dispara cada atualização de tela, ou para escrever testes de API/socket diretamente (sem passar pela UI).

### Cliente → Servidor

| Evento | Payload | Efeito |
|---|---|---|
| `create-room` | `{ roomName, password, name, spectator }` | Cria sala (máx. 5 simultâneas) e já entra nela |
| `join-room` | `{ roomId, password, name, spectator }` | Entra numa sala existente, valida senha |
| `vote` | `card` (string) | Vota; ignorado se for espectador ou se a rodada já foi revelada |
| `reveal` | — | Revela os votos; só funciona se **todos** os jogadores sentados (não espectadores) já votaram; ignorado se quem chamou for espectador |
| `reset` | — | Limpa todos os votos e fecha a revelação; ignorado se quem chamou for espectador |
| `throw-paper` | `targetId` (socket id) | Joga bolinha de papel num outro jogador da mesma sala |
| `leave-room` | — | Sai da sala atual; se ficar vazia, a sala é destruída |

### Servidor → Cliente

| Evento | Payload | Quando |
|---|---|---|
| `rooms` | `[{ id, name, playerCount }]` | Toda vez que a lista de salas muda (criação, remoção, entrada/saída) — enviado pra **todo mundo conectado**, mesmo quem está dentro de uma mesa |
| `room-error` | string (mensagem) | Senha errada, nome vazio, sala não existe, limite de 5 salas atingido, etc. |
| `joined` | `{ roomId, roomName, spectator }` | Confirma que você entrou numa sala com sucesso |
| `state` | `{ roomName, revealed, cards, allVoted, players[], spectators[] }` | Estado completo da mesa, enviado só pra quem está naquela sala, a cada mudança (voto, revelar, resetar, entrar/sair) |
| `paper-thrown` | `{ fromId, toId, fromName }` | Alguém jogou bolinha de papel em alguém da sala |
| `room-closed` | string (motivo) | Sala foi fechada (ficou vazia ou 30 min sem atividade) — quem ainda estava conectado é avisado e volta ao lobby |

**Formato de `players[]` dentro de `state`:** `{ id, name, voted: boolean, vote: string|null }` (vote só vem preenchido depois de `revealed: true`).
**Formato de `spectators[]`:** `{ id, name }`.

## Regras de negócio relevantes para casos de teste

- Máximo de **5 salas simultâneas**. A 6ª tentativa de criar falha com `room-error`.
- Senha é **por sala** (definida na criação), não há senha global. **Senha é obrigatória para criar sala** — o front exibe a dica "Informe uma senha para a sala" e bloqueia o submit sem ela (confirmado em produção em 2026-06-25; não estava documentado antes disso).
- Espectador: não ocupa cadeira, não vota, não vê o baralho (`.hand` fica `hidden`), não vê os botões "Revelar"/"Nova rodada".
- "Revelar" só habilita quando **todos os jogadores sentados** votaram (espectadores não contam). Validado tanto no front (botão `disabled`) quanto no back (ignora o evento).
- Espectador não consegue acionar `reveal`/`reset` nem manipulando o socket diretamente (validação também existe no servidor).
- Sala fecha (e expulsa todo mundo pro lobby com toast) quando o último jogador sai, ou após 30 min sem nenhuma atividade (qualquer evento de jogo conta como atividade).
- Nome de jogador: máx. 20 caracteres. Nome de sala: máx. 30 caracteres. Ambos viram string vazia após `trim()` são rejeitados.

## Cobertura atual (`tests/`)

- `lobby.spec.ts` — sala aparece pra outra sessão, sala some quando esvazia
- `criar-sala.spec.ts` — nome vazio rejeitado, limite de 5 salas simultâneas (`@quota`)
- `entrar-sala.spec.ts` — senha errada não entra
- `votacao.spec.ts` — voto oculto, botão revelar habilita quando todos votam, consenso, nova rodada, voto ignorado pós-revelação
- `espectador.spec.ts` — espectador sem cadeira/cartas/controles
- `interacao.spec.ts` — bolinha de papel (visibilidade do botão, notificação só pra quem recebeu)
- `smoke.spec.ts` — fluxo crítico ponta a ponta (criar, entrar, votar, revelar)

## Sugestões de cenários ainda não cobertos

- [ ] Nome de jogador/sala no limite exato de caracteres (20/30) e um acima
- [ ] Sala fecha quando alguém perde conexão (offline) sem clicar em "Sair da mesa"
- [ ] Fallback visual (`cat-fallback`) quando a imagem do cataas.com falha/demora
- [ ] Bolinha de papel jogada em alguém que já saiu da sala
