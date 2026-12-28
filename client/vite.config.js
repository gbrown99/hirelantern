import process from 'node:process';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In development the API runs on its own port. In Docker, nginx does this job.
    proxy: { '/api': process.env.VITE_API_URL || 'http://localhost:3000' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/testing/setup.js',
  },
});
