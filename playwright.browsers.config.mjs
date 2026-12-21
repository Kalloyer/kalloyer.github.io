// A mesma suíte em Firefox e WebKit (10.5I.1), pelo comando make validate-browsers. Usa os
// navegadores do Playwright já instalados no computador; nada é baixado aqui.
import { existsSync } from 'node:fs';
import { defineConfig, firefox, webkit } from '@playwright/test';
import base from './playwright.config.mjs';

for (const [name, type] of Object.entries({ firefox, webkit })) {
  if (!existsSync(type.executablePath())) throw new Error(`${name} do Playwright não está instalado (README, "Firefox e WebKit"). Instalar exige autorização do proprietário.`);
}
const { channel, launchOptions, ...use } = base.use;

export default defineConfig({
  ...base,
  workers: 3,
  forbidOnly: true,
  reporter: [['./tests/helpers/browsers-reporter.mjs']],
  outputDir: '/tmp/kalloyer-playwright-browsers',
  use,
  projects: [
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});
