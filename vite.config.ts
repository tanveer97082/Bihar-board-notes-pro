import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: 'public',
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
            return 'vendor-firebase';
          }
          if (id.includes('node_modules/d3')) {
            return 'vendor-d3';
          }
          if (id.includes('node_modules/jspdf') || id.includes('node_modules/html2canvas-pro')) {
            return 'vendor-pdf';
          }
          if (id.includes('node_modules/lucide-react') || id.includes('node_modules/react')) {
            return 'vendor-ui';
          }
        },
      },
    },
  },
});
