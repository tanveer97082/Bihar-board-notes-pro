import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: 'android/app/src/main/assets',
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
