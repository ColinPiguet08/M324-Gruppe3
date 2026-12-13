const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

function createDatabase(databasePath = process.env.DATABASE_PATH || path.join(__dirname, '../../data/albums.sqlite')) {
  if (databasePath !== ':memory:') fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new Database(databasePath);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS albums (
      id TEXT PRIMARY KEY,
      releaseDate TEXT NOT NULL,
      title TEXT NOT NULL,
      bandId TEXT NOT NULL,
      bandName TEXT NOT NULL,
      label TEXT NOT NULL,
      price REAL NOT NULL CHECK(price > 0)
    );
    CREATE INDEX IF NOT EXISTS idx_albums_release_date ON albums(releaseDate DESC);
  `);
  return db;
}
module.exports = { createDatabase };
