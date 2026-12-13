const express = require('express');
const path = require('node:path');
const { createDatabase } = require('./db/database');
const { createBandRepository } = require('./repositories/bandRepository');
const { createBandService } = require('./services/bandService');
const { createBandController } = require('./controllers/bandController');
const { createBandRoutes } = require('./routes/bandRoutes');

function createApp({ repository } = {}) {
  const app = express();
  const publicDirectory = path.resolve(__dirname, '..', 'public');

  // The Albums UI runs on port 3002 and reads bands from this service in the browser.
  const allowedOrigins = new Set([
    'http://localhost:3002',
    'http://127.0.0.1:3002'
  ]);
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  app.use(express.json({ limit: '100kb' }));

  // Serve the UI explicitly at / and its CSS/JavaScript files from /public.
  app.get('/', (req, res) => res.sendFile(path.join(publicDirectory, 'index.html')));
  app.use(express.static(publicDirectory));

  let activeRepository = repository;
  if (!activeRepository) {
    const db = createDatabase();
    activeRepository = createBandRepository(db);
    app.locals.database = db;
  }

  app.use('/bands', createBandRoutes(createBandController(createBandService(activeRepository))));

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
