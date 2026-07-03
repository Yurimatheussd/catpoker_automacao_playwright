import { test, expect } from '../support/fixtures';
import { TablePage } from '../support/pages';
import { seatTwoPlayers } from '../support/scenarios';

test('Botão de bolinha de papel só aparece na cadeira dos outros jogadores @smoke', async ({ players }) => {
  await seatTwoPlayers(players, 'Ana', 'Bruno', 'Sala Bolinha Botao');
  const anaTable = new TablePage(await players.getPage('Ana'));

  await expect(anaTable.seatByName('Ana').locator('.throw-btn')).toHaveCount(0);
  await expect(anaTable.seatByName('Bruno').locator('.throw-btn')).toBeVisible();
});

test('Jogar bolinha de papel notifica só quem recebeu @smoke', async ({ players }) => {
  await seatTwoPlayers(players, 'Ana', 'Bruno', 'Sala Bolinha Toast');
  const anaTable = new TablePage(await players.getPage('Ana'));
  const brunoTable = new TablePage(await players.getPage('Bruno'));

  await anaTable.throwPaperAt('Bruno');

  await expect(brunoTable.toast).toContainText('Ana');
  await expect(anaTable.toast).toHaveCount(0);
});
