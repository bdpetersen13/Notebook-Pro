const { app } = require('electron');

console.log('Electron app:', typeof app, app);

if (app) {
  app.whenReady().then(() => {
    console.log('App is ready!');
    app.quit();
  });
} else {
  console.error('app is undefined!');
  process.exit(1);
}
