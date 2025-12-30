// Simple build script for Electron main and preload
import { build } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function buildMain() {
  await build({
    configFile: false,
    build: {
      ssr: true,
      outDir: 'dist-electron',
      lib: {
        entry: path.resolve(__dirname, 'electron/main.ts'),
        formats: ['cjs'],
        fileName: () => 'main.cjs'
      },
      rollupOptions: {
        external: ['electron', 'better-sqlite3', /^node:.*/]
      }
    }
  });
}

async function buildPreload() {
  await build({
    configFile: false,
    build: {
      ssr: true,
      outDir: 'dist-electron',
      lib: {
        entry: path.resolve(__dirname, 'electron/preload.ts'),
        formats: ['cjs'],
        fileName: () => 'preload.cjs'
      },
      rollupOptions: {
        external: ['electron']
      }
    }
  });
}

await buildMain();
await buildPreload();
console.log('✓ Electron main and preload built successfully');
