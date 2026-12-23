import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import csp from './scripts/csp-integration.mjs';

export default defineConfig({
  site: 'https://kalloyer.github.io/',
  base: '/',
  output: 'static',
  // Por último: calcula os hashes sobre o HTML final (docs/SEGURANCA_E_PUBLICACAO.md).
  integrations: [csp()],
  // Desenvolvimento local: porta fixa, somente loopback, sem trocar de porta.
  server: { port: 5177, host: '127.0.0.1' },
  vite: {
    plugins: [tailwindcss()],
    server: { strictPort: true },
  },
});
