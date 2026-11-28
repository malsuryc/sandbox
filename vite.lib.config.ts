import { copyFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: {
    alias: {
      'node:zlib': fileURLToPath(new URL('./src/engine/zlib-browser-shim.ts', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist-lib',
    emptyOutDir: false,
    sourcemap: false,
    lib: {
      entry: {
        index: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
        missions: fileURLToPath(new URL('./src/missions/index.ts', import.meta.url)),
        ui: fileURLToPath(new URL('./src/ui/index.ts', import.meta.url)),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: ['diff', 'sprintf-js', 'turndown'],
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
      },
    },
  },
  plugins: [
    {
      name: 'copy-scoped-styles',
      closeBundle() {
        mkdirSync('dist-lib', { recursive: true })
        copyFileSync('src/ui/workbench.css', 'dist-lib/styles.css')
      },
    },
  ],
})
