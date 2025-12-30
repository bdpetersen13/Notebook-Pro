import electron from 'electron';

console.log('Electron:', typeof electron, Object.keys(electron || {}).slice(0, 10));

if (electron && electron.app) {
  electron.app.whenReady().then(() => {
    console.log('App is ready!');
    electron.app.quit();
  });
} else {
  console.error('electron or electron.app is undefined!');
  process.exit(1);
}
