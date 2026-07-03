import { test, expect } from '../support/fixtures';
import { LobbyPage, TablePage } from '../support/pages';

test('Espectador entra sem cadeira, cartas ou controles @smoke', async ({ page, baseURL }) => {
  await page.goto(baseURL!);
  await new LobbyPage(page).createRoom({ roomName: 'Sala Espectador', yourName: 'Elis', spectator: true });

  const table = new TablePage(page);
  await expect(table.hand).toBeHidden();
  await expect(table.revealBtn).toBeHidden();
  await expect(table.spectatorsBar).toContainText('Elis');
});
