import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { LobbyPage, TablePage } from './pages';

type PlayerRegistry = { getPage(name: string): Promise<Page> };

/** Cria a sala com `p1` e senta `p2` nela, retornando as duas páginas já sentadas. */
export async function seatTwoPlayers(players: PlayerRegistry, p1: string, p2: string, roomName: string) {
  const page1 = await players.getPage(p1);
  await new LobbyPage(page1).createRoom({ roomName, yourName: p1 });
  const page2 = await players.getPage(p2);
  await new LobbyPage(page2).joinRoom({ roomName, yourName: p2 });
  await expect(new TablePage(page1).seatByName(p2)).toBeVisible();
  return { page1, page2 };
}
