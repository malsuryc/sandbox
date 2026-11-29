import { copyFileSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, transformWithEsbuild } from 'vite'

function rewriteDtsExtensions(dir: string): void {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      rewriteDtsExtensions(full)
    } else if (full.endsWith('.d.ts')) {
      const original = readFileSync(full, 'utf8')
      const updated = original.replace(/(from\s+['"]\.\.?\/[^'"]+)\.ts(['"])/g, '$1.js$2')
      if (updated !== original) writeFileSync(full, updated)
    }
  }
}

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
    minify: 'esbuild',
    chunkSizeWarningLimit: 1400,
    lib: {
      entry: {
        index: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
        missions: fileURLToPath(new URL('./src/missions/index.ts', import.meta.url)),
        ui: fileURLToPath(new URL('./src/ui/index.ts', import.meta.url)),
        kernels: fileURLToPath(new URL('./src/kernels/index.ts', import.meta.url)),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
      },
    },
  },
  plugins: [
    {
      name: 'minify-lib-chunks-and-copy-styles',
      async renderChunk(code) {
        const res = await transformWithEsbuild(code, 'chunk.js', {
          minify: true,
          target: 'es2023',
        })
        return { code: res.code, map: null }
      },
      closeBundle() {
        mkdirSync('dist-lib', { recursive: true })
        copyFileSync('src/ui/workbench.css', 'dist-lib/styles.css')
        rewriteDtsExtensions('dist-lib/types')
      },
    },
  ],
})
