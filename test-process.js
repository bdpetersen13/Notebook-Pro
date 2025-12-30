console.log('Electron version:', process.versions.electron);
console.log('Node version:', process.versions.node);
console.log('Process type:', process.type);
console.log('resourcesPath:', process.resourcesPath);

// Check if process has electron API
if (process.electronBinding) {
  console.log('Has electronBinding');
  try {
    const binding = process.electronBinding('app');
    console.log('electronBinding app:', typeof binding);
  } catch (e) {
    console.log('electronBinding error:', e.message);
  }
}
