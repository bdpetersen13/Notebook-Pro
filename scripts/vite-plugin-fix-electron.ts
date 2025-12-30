import type { Plugin } from 'vite';
import fs from 'fs';
import path from 'path';

export function fixElectronImports(): Plugin {
  return {
    name: 'fix-electron-imports',
    closeBundle() {
      const mainJsPath = path.join(__dirname, '../out/main/index.js');

      if (!fs.existsSync(mainJsPath)) {
        return;
      }

      let content = fs.readFileSync(mainJsPath, 'utf8');

      // Fix the main issue: Vite converts named imports to require with renaming
      // Convert: const electron = require("electron"); const { app: app$2 } = electron;
      // To: const { app, BrowserWindow, ipcMain } = require("electron");

      // First, remove the default electron require if it exists
      content = content.replace(/const electron = require\("electron"\);\s*/g, '');

      // Replace any destructuring with renamed variables
      content = content.replace(
        /const \{ (app|BrowserWindow|ipcMain):\s*\w+\$\d+ \} = electron;/g,
        ''
      );

      // Replace references to electron.X with just X
      content = content.replace(/electron\.app/g, 'app');
      content = content.replace(/electron\.BrowserWindow/g, 'BrowserWindow');
      content = content.replace(/electron\.ipcMain/g, 'ipcMain');
      content = content.replace(/electron\.dialog/g, 'dialog');
      content = content.replace(/electron\.shell/g, 'shell');

      // Replace any app$N, BrowserWindow$N, ipcMain$N, dialog$N, shell$N with their base names
      content = content.replace(/\b(app|BrowserWindow|ipcMain|dialog|shell)\$\d+/g, '$1');

      // Add a single proper require at the top, after "use strict"
      if (content.includes('"use strict"')) {
        content = content.replace(
          '"use strict";',
          '"use strict";\nconst { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");'
        );
      }

      fs.writeFileSync(mainJsPath, content);
      console.log('[Plugin] Fixed electron imports');
    }
  };
}
