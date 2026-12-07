import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],

  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,

    proxy: {
      "/api": {
        target: "http://192.168.91.20:3000",
        changeOrigin: true
      },

      "^/openlibrary/search\\.json(?:\\?|$)": {
        target: "https://openlibrary.org",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/openlibrary/, ""),
        timeout: 15000,
        proxyTimeout: 15000
      }
    }
  }
});
