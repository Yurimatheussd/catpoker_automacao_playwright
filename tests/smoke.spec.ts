import { test, expect } from '../support/fixtures';
import { LobbyPage, TablePage, ResultModal } from '../support/pages';

/** Verificação rápida de que o caminho principal da app está de pé. */
test('Ana abre a sala, Bruno e Carla entram, todos votam e revelam @smoke', async ({ players }) => {
  const anaPage = await players.getPage('Ana');
  await new LobbyPage(anaPage).createRoom({ roomName: 'Sala Smoke', yourName: 'Ana' });
  const anaTable = new TablePage(anaPage);
  await expect(anaTable.roomTitle).toContainText('Sala Smoke');

  const brunoPage = await players.getPage('Bruno');
  await new LobbyPage(brunoPage).joinRoom({ roomName: 'Sala Smoke', yourName: 'Bruno' });
  const carlaPage = await players.getPage('Carla');
  await new LobbyPage(carlaPage).joinRoom({ roomName: 'Sala Smoke', yourName: 'Carla' });

  await anaTable.vote('5');
  await new TablePage(brunoPage).vote('5');
  await new TablePage(carlaPage).vote('5');
  await anaTable.reveal();

  await expect(new ResultModal(anaPage).summary).toContainText('Consenso: 5');
});
