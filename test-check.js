const electronPath = require('electron');
console.log('Electron path:', electronPath);
console.log('Type:', typeof electronPath);

// Try to load it as a module
try {
  const electron = require(electronPath);
  console.log('Loaded via path - Type:', typeof electron);
  console.log('Keys:', Object.keys(electron || {}).slice(0, 20));
} catch (err) {
  console.error('Cannot load via path:', err.message);
}
