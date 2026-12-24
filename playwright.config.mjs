import { defineConfig } from '@playwright/test';
// Porta própria dos testes (diferente do dev 5177 e do preview 4177).
const PORT = 4178;

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '**/*.spec.mjs',
  fullyParallel: false,
  // Um processo ao rodar um arquivo só; a suíte inteira roda em dois grupos (npm run test:chrome).
  workers: 1,
  retries: 0,
  // Um test.only esquecido reduziria a suíte sem aviso.
  forbidOnly: true,
  reporter: [['list']],
  // Artefatos fora do projeto; nada é gravado no repositório.
  outputDir: '/tmp/kalloyer-playwright-results',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    // Usa o Google Chrome instalado no sistema (sem baixar navegadores) em contexto isolado,
    // sem o perfil pessoal. Para outro executável: CHROME_PATH=/caminho/chrome.
    ...(process.env.CHROME_PATH
      ? { launchOptions: { executablePath: process.env.CHROME_PATH } }
      : { channel: 'chrome' }),
    headless: true,
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
  webServer: {
    command: `node tests/helpers/serve-dist.mjs ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 20_000,
  },
});
