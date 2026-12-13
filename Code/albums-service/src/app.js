const express = require('express');
const path = require('node:path');
const { createDatabase } = require('./db/database');
const { createAlbumRepository } = require('./repositories/albumRepository');
const { createBandsClient } = require('./clients/bandsClient');
const { createAlbumService } = require('./services/albumService');
const { createAlbumController } = require('./controllers/albumController');
const { createAlbumRoutes } = require('./routes/albumRoutes');

function createApp({ repository, bandsClient } = {}) {
  const app = express();
  const publicDirectory = path.resolve(__dirname, '..', 'public');
  app.use(express.json({ limit: '100kb' }));

  // Serve the UI explicitly at / and its CSS/JavaScript files from /public.
  app.get('/', (req, res) => res.sendFile(path.join(publicDirectory, 'index.html')));
  app.use(express.static(publicDirectory));

  let activeRepository = repository;
  if (!activeRepository) {
    const db = createDatabase();
    activeRepository = createAlbumRepository(db);
    app.locals.database = db;
  }

  const activeBandsClient = bandsClient || createBandsClient();
  const service = createAlbumService(activeRepository, activeBandsClient);
  const controller = createAlbumController(service);
  app.use('/albums', createAlbumRoutes(controller));

  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Ungültiges JSON im Request-Body.' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Interner Serverfehler.' });
  });

  return app;
}

module.exports = { createApp };
