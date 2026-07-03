import { test, expect } from '../support/fixtures';
import { LobbyPage, TablePage } from '../support/pages';

test.beforeEach(async ({ page, baseURL }) => {
  await page.goto(baseURL!);
  // #room-list só fica visível quando há salas (lobby vazio mostra #room-list-empty
  // no lugar) — checamos o botão de criar sala, que existe nos dois estados.
  await expect(new LobbyPage(page).createRoomBtn).toBeVisible();
});

test('Sala criada aparece no lobby para outra sessão @smoke', async ({ page, players }) => {
  const lobby = new LobbyPage(page);
  await lobby.createRoom({ roomName: 'Sala Visivel', yourName: 'Ana' });
  await expect(new TablePage(page).roomTitle).toContainText('Sala Visivel');

  const observerPage = await players.getPage('observador');
  await expect(new LobbyPage(observerPage).roomCard('Sala Visivel')).toBeVisible();
});

test('Sala desaparece do lobby quando o último jogador sai @smoke', async ({ page }) => {
  const lobby = new LobbyPage(page);
  await lobby.createRoom({ roomName: 'Sala Temporaria', yourName: 'Ana' });
  await new TablePage(page).leaveTable();
  await expect(lobby.roomCard('Sala Temporaria')).toHaveCount(0);
});
