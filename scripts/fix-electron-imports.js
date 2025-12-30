const fs = require('fs');
const path = require('path');

const mainJsPath = path.join(__dirname, '../out/main/index.js');

if (fs.existsSync(mainJsPath)) {
  let content = fs.readFileSync(mainJsPath, 'utf8');

  // Replace all electron.app, electron.BrowserWindow, electron.ipcMain, electron.dialog, electron.shell with destructured versions
  content = content.replace(/electron\.app/g, 'app');
  content = content.replace(/electron\.BrowserWindow/g, 'BrowserWindow');
  content = content.replace(/electron\.ipcMain/g, 'ipcMain');
  content = content.replace(/electron\.dialog/g, 'dialog');
  content = content.replace(/electron\.shell/g, 'shell');

  // Fix the destructuring at the top to include all needed exports
  // Replace the existing require statement to include all needed exports
  content = content.replace(
    /const \{ app, BrowserWindow, ipcMain \} = require\("electron"\);/g,
    'const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");'
  );

  // Handle any app$N variable (where N is any number)
  content = content.replace(
    /const \{ app: app\$\d+ \} = require\("electron"\);/g,
    'const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");'
  );

  // Replace any remaining app$N with app (where N is any number)
  content = content.replace(/app\$\d+/g, 'app');

  // Remove duplicate destructuring statements (keep only the first one)
  const lines = content.split('\n');
  const seenDestructuring = new Set();
  const filteredLines = lines.filter(line => {
    // Match any line that destructures from require("electron")
    if (line.match(/^const \{.*\} = require\("electron"\);/)) {
      if (seenDestructuring.has('electron')) {
        return false; // Skip duplicate
      }
      seenDestructuring.add('electron');
      return true;
    }
    return true;
  });
  content = filteredLines.join('\n');

  fs.writeFileSync(mainJsPath, content);
  console.log('Fixed electron imports in main process');
} else {
  console.error('Main process bundle not found at:', mainJsPath);
}
