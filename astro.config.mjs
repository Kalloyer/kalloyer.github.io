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
    // Uma só folha para as duas páginas (10.7.3): separadas, a principal pediria um arquivo a mais, com as regras em
    // outra ordem, e o Astro embutiria no HTML a folha pequena da 404, que a política de segurança bloqueia.
    build: { cssCodeSplit: false },
    server: { strictPort: true },
  },
});
