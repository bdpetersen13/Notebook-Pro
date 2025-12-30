import * as esbuild from 'esbuild'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const electronPath = require('electron')

const isWatch = process.argv.includes('--watch')

const sharedConfig = {
  bundle: true,
  platform: 'node',
  target: 'node18',
  external: ['electron', 'better-sqlite3'],
  format: 'cjs', // Use CJS but with proper electron handling
  define: {
    'process.env.ELECTRON_PATH': JSON.stringify(electronPath)
  }
}

async function build() {
  if (isWatch) {
    const ctx = await esbuild.context({
      ...sharedConfig,
      entryPoints: ['electron/main.ts', 'electron/preload.ts'],
      outdir: 'dist-electron'
    })
    await ctx.watch()
    console.log('[watch] Build finished, watching for changes...')
  } else {
    await esbuild.build({
      ...sharedConfig,
      entryPoints: { main: 'electron/main.ts', preload: 'electron/preload.ts' },
      outdir: 'dist-electron'
    })
    console.log('✓ Electron processes built')
  }
}

build().catch(() => process.exit(1))
