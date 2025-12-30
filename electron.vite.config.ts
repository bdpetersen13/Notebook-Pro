import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { fixElectronImports } from './scripts/vite-plugin-fix-electron'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin(), fixElectronImports()],
    build: {
      rollupOptions: {
        output: {
          format: 'cjs',
          entryFileNames: '[name].js',
          manualChunks: undefined
        },
        external: ['electron']
      },
      minify: false
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer'),
        '@': resolve('src/renderer')
      }
    },
    plugins: [react()]
  }
})
