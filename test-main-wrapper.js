console.log('[WRAPPER] Starting Electron app test');
console.log('[WRAPPER] process.versions.electron:', process.versions.electron);
console.log('[WRAPPER] process.type:', process.type);

console.log('\n[WRAPPER] Testing require("electron"):');
const electron_module = require('electron');
console.log('[WRAPPER] typeof:', typeof electron_module);
console.log('[WRAPPER] value:', electron_module);

if (typeof electron_module === 'object') {
  console.log('[WRAPPER] Keys:', Object.keys(electron_module).slice(0, 20));
  const { app } = electron_module;
  console.log('[WRAPPER] app:', typeof app, app ? 'EXISTS' : 'UNDEFINED');
  
  if (app) {
    app.whenReady().then(() => {
      console.log('[WRAPPER] SUCCESS - App is ready!');
      app.quit();
    });
  }
} else {
  console.log('[WRAPPER] FAIL - electron is not an object, its a', typeof electron_module);
  process.exit(1);
}
