import { app } from 'electron';

console.log('app:', app);

if (app) {
  app.whenReady().then(() => {
    console.log('SUCCESS: App is ready!');
    app.quit();
  });
} else {
  console.error('FAIL: app is undefined');
  process.exit(1);
}
