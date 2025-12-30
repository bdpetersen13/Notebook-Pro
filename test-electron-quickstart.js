// Try the exact pattern from Electron quickstart
const { app, BrowserWindow } = require('electron');

console.log('Testing Electron module loading...');
console.log('  typeof require("electron"):', typeof require('electron'));

// Create the window when ready
app.whenReady().then(() => {
  console.log('SUCCESS! Electron works!');
  app.quit();
});
