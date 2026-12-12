import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Development mein /api ki saari requests backend (port 5001) par chali jaati hain.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5001',
      '/uploads': 'http://localhost:5001',
    },
  },
});
