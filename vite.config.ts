import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

const previewMode = process.env.BASE44_PREVIEW_MODE === '1'
const sandboxHost = process.env.BASE44_SANDBOX_HOST_DOMAIN

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared': path.resolve(__dirname, './shared'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    // The preview proxy forwards a rotating sandbox hostname; extend the dev
    // server allowlist only in preview mode. Vite also reads
    // __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS from the environment.
    allowedHosts: previewMode && sandboxHost ? [`.${sandboxHost}`] : [],
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY || 'http://localhost:8787',
        changeOrigin: false,
      },
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
})
