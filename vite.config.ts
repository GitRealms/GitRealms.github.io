import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
export default defineConfig({
  plugins: [tailwindcss()],
  build: { rollupOptions: { input: { it: resolve('index.html'), en: resolve('en/index.html') } } },
});
