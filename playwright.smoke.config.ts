import { defineConfig, devices } from '@playwright/test';

/**
 * Config separado do padrão de propósito: o smoke test roda headed e com slowMo
 * pra ser observado visualmente, e fica isolado num outputDir próprio pra não
 * ser varrido/duplicado por `npx playwright test` (config padrão).
 */
export default defineConfig({
  testDir: './tests',
  grep: /@smoke/,
  workers: 1,
  // Mesmo motivo do playwright.config.ts: servidor real, e aqui ainda rodando
  // headed/slowMo, que naturalmente deixa o primeiro carregamento mais lento.
  expect: { timeout: 8000 },
  outputDir: 'test-results-smoke',
  reporter: [['list']],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://catpoker.discloud.app/',
    headless: false,
    launchOptions: { slowMo: 250 },
  },
  projects: [
    {
      name: 'smoke',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
