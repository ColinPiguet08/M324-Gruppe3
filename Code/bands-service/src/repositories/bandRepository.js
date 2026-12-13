function createBandRepository(db) {
  const insert = db.prepare(`
    INSERT INTO bands (id, name, genre, foundingDate, memberCount, dissolutionDate)
    VALUES (@id, @name, @genre, @foundingDate, @memberCount, @dissolutionDate)
  `);
  const findPage = db.prepare(`
    SELECT id, name, genre, foundingDate, memberCount, dissolutionDate
    FROM bands ORDER BY name COLLATE NOCASE, id LIMIT @limit OFFSET @offset
  `);
  const count = db.prepare('SELECT COUNT(*) AS total FROM bands');

  return {
    create(band) {
      // Only bind columns that exist in the SQL statement; `status` is a derived API field.
      insert.run({
        id: band.id,
        name: band.name,
        genre: band.genre,
        foundingDate: band.foundingDate,
        memberCount: band.memberCount,
        dissolutionDate: band.dissolutionDate
      });
      return band;
    },
    findPage({ limit, offset }) { return findPage.all({ limit, offset }); },
    count() { return count.get().total; }
  };
}
module.exports = { createBandRepository };
