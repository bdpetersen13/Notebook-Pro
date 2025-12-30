import * as esbuild from 'esbuild'

// Build main process
await esbuild.build({
  entryPoints: ['electron/main.ts'],
  bundle: true,
  platform: 'node',
  target: 'node18',
  outfile: 'dist-electron/main.js',
  external: ['electron', 'better-sqlite3'],
  format: 'cjs'
})

// Build preload
await esbuild.build({
  entryPoints: ['electron/preload.ts'],
  bundle: true,
  platform: 'node',
  target: 'node18',
  outfile: 'dist-electron/preload.js',
  external: ['electron'],
  format: 'cjs'
})

console.log('✓ Electron processes built with esbuild')
