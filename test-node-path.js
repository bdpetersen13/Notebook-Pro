console.log('NODE_PATH:', process.env.NODE_PATH);
console.log('Module paths:', require.module.paths.slice(0, 5));
console.log('Electron in cache?', require.cache.electron ? 'yes' : 'no');

// Try to get electron directly from process
if (process.versions.electron) {
  console.log('Running in Electron:', process.versions.electron);
  console.log('Process type:', process.type);
}
