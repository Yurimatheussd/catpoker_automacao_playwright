import { test, expect } from '../support/fixtures';
import { LobbyPage } from '../support/pages';

test('Senha errada não permite entrar na sala @smoke', async ({ page, baseURL, players }) => {
  const creatorPage = await players.getPage('Carla');
  await new LobbyPage(creatorPage).createRoom({ roomName: 'Sala Protegida', yourName: 'Carla', password: 'segredo123' });

  await page.goto(baseURL!);
  const lobby = new LobbyPage(page);
  await lobby.joinRoom({ roomName: 'Sala Protegida', yourName: 'Diego', password: 'errada000' });

  await expect(lobby.joinRoomError).toBeVisible();
  await expect(lobby.createRoomBtn).toBeVisible();
});
