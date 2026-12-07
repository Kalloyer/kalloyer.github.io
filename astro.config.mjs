import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://kalloyer.github.io/',
  base: '/',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
