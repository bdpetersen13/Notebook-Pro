import pkg from 'electron';
const { app } = pkg;

console.log('pkg:', typeof pkg, Object.keys(pkg || {}).slice(0, 10));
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
