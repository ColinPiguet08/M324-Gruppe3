const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

function createDatabase(databasePath = process.env.DATABASE_PATH || path.join(__dirname, '../../data/bands.sqlite')) {
  if (databasePath !== ':memory:') fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new Database(databasePath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS bands (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      genre TEXT NOT NULL,
      foundingDate TEXT NOT NULL,
      memberCount INTEGER NOT NULL CHECK(memberCount > 0),
      dissolutionDate TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_bands_name ON bands(name COLLATE NOCASE);
  `);
  return db;
}
module.exports = { createDatabase };
