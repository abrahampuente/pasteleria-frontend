import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // el backend permite CORS desde este puerto
  },
  test: {
    environment: 'jsdom', // simula el navegador (localStorage, window) en las pruebas
  },
});
