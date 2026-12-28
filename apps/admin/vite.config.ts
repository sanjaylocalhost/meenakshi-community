import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://13.50.226.82:5000', // Local fallback: 'http://localhost:5000'
        changeOrigin: true,
      },
      '/auth': {
        target: 'http://13.50.226.82:5000', // Local fallback: 'http://localhost:5000'
        changeOrigin: true,
      },
    },
  },
});
