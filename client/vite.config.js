import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': process.env.API_URL || 'http://localhost:4000' },
  },
  // Fonts stay as files: the server's content policy does not allow inlined ones.
  build: { assetsInlineLimit: 0 },
});
