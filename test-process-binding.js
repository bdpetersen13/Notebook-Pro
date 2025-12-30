console.log('Checking process.electronBinding...');

if (typeof process._linkedBinding === 'function') {
  console.log('Has _linkedBinding');
  try {
    const binding = process._linkedBinding('electron_browser_app');
    console.log('Got app binding:', typeof binding);
  } catch (e) {
    console.log('Error:', e.message);
  }
}

// Try the common require override
if (global.require && global.require.toString().includes('electron')) {
  console.log('Global require looks modified for Electron');
}

// Check for remote
if (process.electronBinding) {
  console.log('Has electronBinding function');
}

console.log('Module._load:', typeof require('module')._load);
