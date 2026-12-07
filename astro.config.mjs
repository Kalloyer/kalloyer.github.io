import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://kalloyer.github.io/',
  base: '/',
  output: 'static',
  // Desenvolvimento local: porta fixa, somente loopback, sem trocar de porta.
  server: { port: 5177, host: '127.0.0.1' },
  vite: {
    plugins: [tailwindcss()],
    server: { strictPort: true },
  },
});
