const { randomUUID } = require('node:crypto');
function createAlbumService(repository, bandsClient) {
  return {
    async createAlbum(input) {
      const band = await bandsClient.findBandById(input.bandId);
      if (!band) {
        const error = new Error('Die angegebene Band wurde nicht gefunden.');
        error.statusCode = 404;
        throw error;
      }
      return repository.create({
        id: randomUUID(),
        releaseDate: input.releaseDate,
        title: input.title.trim(),
        bandId: band.id,
        bandName: band.name,
        label: input.label.trim(),
        price: input.price
      });
    },
    getAlbums({ page, limit }) {
      const total = repository.count();
      return {
        albums: repository.findPage({ limit, offset:(page - 1) * limit }),
        pagination: { page, limit, total, totalPages:Math.ceil(total / limit) }
      };
    }
  };
}
module.exports = { createAlbumService };
