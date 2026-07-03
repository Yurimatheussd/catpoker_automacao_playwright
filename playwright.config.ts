import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  // Servidor real só aceita 5 salas simultâneas no total (entre todos os usuários).
  // Poucos workers = menos testes criando sala ao mesmo tempo = menos chance de
  // estourar esse limite competindo com outros testes (ou com usuários reais).
  workers: 3,
  // Servidor real compartilhado (não um mock local) — sob carga paralela a
  // latência de ida-e-volta do socket varia mais que num app local.
  expect: { timeout: 8000 },
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://catpoker.discloud.app/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    headless: false,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
