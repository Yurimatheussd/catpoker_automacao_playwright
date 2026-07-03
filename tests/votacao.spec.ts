import { test, expect } from '../support/fixtures';
import { TablePage, ResultModal } from '../support/pages';
import { seatTwoPlayers } from '../support/scenarios';

test('Votos ficam ocultos até revelar @smoke', async ({ players }) => {
  const { page2 } = await seatTwoPlayers(players, 'Ana', 'Bruno', 'Sala Votacao');
  await new TablePage(await players.getPage('Ana')).vote('5');

  const badge = new TablePage(page2).seatByName('Ana').locator('.vote-badge');
  await expect(badge).toHaveText('✓');
});

test('Revelar habilita só quando todos votam @smoke', async ({ players }) => {
  await seatTwoPlayers(players, 'Ana', 'Bruno', 'Sala Revelar');
  const anaTable = new TablePage(await players.getPage('Ana'));
  const brunoTable = new TablePage(await players.getPage('Bruno'));

  await anaTable.vote('5');
  await expect(anaTable.revealBtn).toBeDisabled();

  await brunoTable.vote('5');
  await expect(anaTable.revealBtn).toBeEnabled();
});

test('Resultado mostra consenso quando todos votam igual @smoke', async ({ players }) => {
  await seatTwoPlayers(players, 'Ana', 'Bruno', 'Sala Consenso');
  const anaPage = await players.getPage('Ana');
  const anaTable = new TablePage(anaPage);
  const brunoTable = new TablePage(await players.getPage('Bruno'));

  await anaTable.vote('8');
  await brunoTable.vote('8');
  await anaTable.reveal();

  await expect(new ResultModal(anaPage).summary).toContainText('Consenso: 8');
});

test('Nova rodada limpa os votos de todos @smoke', async ({ players }) => {
  await seatTwoPlayers(players, 'Ana', 'Bruno', 'Sala NovaRodada');
  const anaPage = await players.getPage('Ana');
  const anaTable = new TablePage(anaPage);
  const brunoTable = new TablePage(await players.getPage('Bruno'));

  await anaTable.vote('3');
  await brunoTable.vote('5');
  await anaTable.reveal();
  await new ResultModal(anaPage).close();
  await anaTable.newRound();

  await expect(anaTable.seats.locator('.vote-badge')).toHaveCount(0);
});

test('Voto é ignorado depois que a rodada foi revelada @smoke', async ({ players }) => {
  await seatTwoPlayers(players, 'Ana', 'Bruno', 'Sala Voto Pos Revelar');
  const anaTable = new TablePage(await players.getPage('Ana'));
  const brunoTable = new TablePage(await players.getPage('Bruno'));

  await anaTable.vote('5');
  await brunoTable.vote('5');
  await anaTable.reveal();

  await expect(brunoTable.cards.first()).toBeDisabled();

  await brunoTable.tryVoteAfterReveal('8');
  const badge = anaTable.seatByName('Bruno').locator('.vote-badge');
  await expect(badge).toHaveText('5');
});
