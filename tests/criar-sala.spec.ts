import { test, expect } from '../support/fixtures';
import { LobbyPage } from '../support/pages';

test.beforeEach(async ({ page, baseURL }) => {
  await page.goto(baseURL!);
});

test('Nome de sala vazio é rejeitado @smoke', async ({ page }) => {
  const lobby = new LobbyPage(page);
  await lobby.createRoomExpectingError({ yourName: 'Bruno' });

  await expect(lobby.createRoomError).toBeVisible();
  await expect(lobby.createRoomBtn).toBeVisible();
});

/**
 * Ocupa as 5 salas simultâneas permitidas pelo servidor — disruptivo se rodado
 * contra produção (bloqueia criação de sala pra usuários reais). Fora do `npm test`
 * padrão; rode via `npm run test:quota` (idealmente contra um servidor de teste).
 */
test('Bloquear criação da 6ª sala simultânea @quota @smoke', async ({ page, baseURL, players }) => {
  for (let i = 1; i <= 5; i++) {
    const creatorPage = await players.getPage(`criador${i}`);
    await new LobbyPage(creatorPage).createRoom({ roomName: `Sala Lote ${i}`, yourName: `Criador${i}` });
  }

  await page.goto(baseURL!);
  const lobby = new LobbyPage(page);
  await expect(lobby.createRoomBtn).toBeDisabled();
  await expect(lobby.createRoomBtn).toContainText('Limite de 5 salas');
});
