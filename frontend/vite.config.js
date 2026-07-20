import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy requests to the backend server in development
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      }
    }
  }
});
