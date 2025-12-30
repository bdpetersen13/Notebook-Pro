const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const fixImports = require('./fix-electron-imports');

// Start electron-vite dev
const vite = spawn('npx', ['electron-vite', 'dev'], {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit',
  shell: true
});

// Watch for changes to the main process output and fix imports
const mainJsPath = path.join(__dirname, '../out/main/index.js');
let fixTimeout;

const watcher = fs.watch(path.join(__dirname, '../out/main'), (eventType, filename) => {
  if (filename === 'index.js') {
    // Debounce the fix to avoid running it too many times
    clearTimeout(fixTimeout);
    fixTimeout = setTimeout(() => {
      try {
        let content = fs.readFileSync(mainJsPath, 'utf8');

        // Only fix if needed (check for electron.app pattern)
        if (content.includes('electron.app') || content.includes('electron.BrowserWindow') || content.includes('electron.ipcMain')) {
          content = content.replace(/electron\.app/g, 'app');
          content = content.replace(/electron\.BrowserWindow/g, 'BrowserWindow');
          content = content.replace(/electron\.ipcMain/g, 'ipcMain');
          content = content.replace(
            /const \{ app: app\$1 \} = electron;/g,
            'const { app, BrowserWindow, ipcMain } = electron;'
          );
          content = content.replace(/app\$1/g, 'app');

          fs.writeFileSync(mainJsPath, content);
          console.log('[Fix] Fixed electron imports in main process');
        }
      } catch (err) {
        console.error('[Fix] Error fixing imports:', err.message);
      }
    }, 100);
  }
});

vite.on('exit', (code) => {
  watcher.close();
  process.exit(code);
});

process.on('SIGINT', () => {
  watcher.close();
  vite.kill('SIGINT');
});

process.on('SIGTERM', () => {
  watcher.close();
  vite.kill('SIGTERM');
});
