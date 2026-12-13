const { createApp } = require('./app');
const app = createApp();
const port = Number(process.env.PORT || 3002);
const server = app.listen(port, () => console.log(`Albums-Service läuft auf http://localhost:${port}`));
function shutdown() {
  server.close(() => {
    if (app.locals.database) app.locals.database.close();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
