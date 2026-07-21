import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Forward X API calls to the local secret-holding proxy (server/x-proxy.mjs).
    // Only active in dev; the browser never sees the Bearer token.
    proxy: {
      '/api/x': {
        target: `http://localhost:${process.env.X_PROXY_PORT ?? 8787}`,
        changeOrigin: true,
      },
    },
  },
})
