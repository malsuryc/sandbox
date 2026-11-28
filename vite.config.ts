import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      'node:zlib': fileURLToPath(new URL('./src/engine/zlib-browser-shim.ts', import.meta.url)),
    },
  },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          'just-bash': ['just-bash/browser'],
        },
      },
    },
  },
})
