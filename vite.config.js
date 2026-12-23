import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import offline from './offline/vitePlugin.js';

export default defineConfig({
  plugins: [react(), offline()],
  build: {
    // the deploy workflow uploads this folder
    outDir: 'build',
  },
  server: {
    port: 3000,
    open: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
