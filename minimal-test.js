// Minimal Electron test from official docs
const { app: electronApp, BrowserWindow } = require('electron');

console.log('[MINIMAL] Loaded electron module');
console.log('[MINIMAL] electronApp type:', typeof electronApp);

function createWindow () {
  console.log('[MINIMAL] Creating window...');
  const win = new BrowserWindow({
    width: 800,
    height: 600
  });
  console.log('[MINIMAL] Window created successfully!');
  setTimeout(() => {
    electronApp.quit();
  }, 1000);
}

if (electronApp) {
  electronApp.whenReady().then(() => {
    console.log('[MINIMAL] App ready!');
    createWindow();
  });
} else {
  console.error('[MINIMAL] electronApp is undefined!');
  process.exit(1);
}
