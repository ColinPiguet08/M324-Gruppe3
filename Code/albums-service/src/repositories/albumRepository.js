function createAlbumRepository(db) {
  const insert = db.prepare(`
    INSERT INTO albums (id, releaseDate, title, bandId, bandName, label, price)
    VALUES (@id, @releaseDate, @title, @bandId, @bandName, @label, @price)
  `);
  const findPage = db.prepare(`
    SELECT id, releaseDate, title, bandId, bandName, label, price
    FROM albums ORDER BY releaseDate DESC, title COLLATE NOCASE LIMIT @limit OFFSET @offset
  `);
  const count = db.prepare('SELECT COUNT(*) AS total FROM albums');
  return {
    create(album) { insert.run(album); return album; },
    findPage({ limit, offset }) { return findPage.all({ limit, offset }); },
    count() { return count.get().total; }
  };
}
module.exports = { createAlbumRepository };
