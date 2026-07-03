import { test as base } from '@playwright/test';
import type { Page } from '@playwright/test';
import { TablePage } from './pages';

type PlayerRegistry = {
  /** Cria (na 1ª chamada) ou reaproveita a página/sessão de um "jogador" pelo nome. */
  getPage(name: string): Promise<Page>;
  entries(): IterableIterator<[string, Page]>;
};

type Fixtures = {
  /** Sala é por sessão de socket: cada jogador nomeado aqui = uma aba/contexto próprio. */
  players: PlayerRegistry;
};

/**
 * O servidor real só permite 5 salas simultâneas no total (entre todos os
 * usuários, reais ou de teste). Fechar o browser context sem clicar em
 * "Sair da mesa" não libera a vaga a tempo de testes paralelos seguintes —
 * por isso toda página tentamos sair da mesa explicitamente no teardown.
 */
async function tryLeaveTable(page: Page) {
  await new TablePage(page).leaveTable({ timeout: 1000 }).catch(() => {});
}

export const test = base.extend<Fixtures>({
  page: async ({ page }, use) => {
    await use(page);
    await tryLeaveTable(page);
  },

  players: async ({ browser, baseURL }, use) => {
    const pages = new Map<string, Page>();
    const registry: PlayerRegistry = {
      async getPage(name: string) {
        let page = pages.get(name);
        if (!page) {
          const context = await browser.newContext();
          page = await context.newPage();
          if (baseURL) await page.goto(baseURL);
          pages.set(name, page);
        }
        return page;
      },
      entries: () => pages.entries(),
    };

    await use(registry);

    for (const page of pages.values()) {
      await tryLeaveTable(page);
      await page.context().close();
    }
  },
});

export { expect } from '@playwright/test';
