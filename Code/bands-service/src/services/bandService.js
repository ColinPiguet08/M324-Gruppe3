const { randomUUID } = require('node:crypto');

function createBandService(repository) {
  return {
    createBand(input) {
      return repository.create({
        id: randomUUID(),
        name: input.name.trim(),
        genre: input.genre.trim(),
        foundingDate: input.foundingDate,
        memberCount: input.memberCount,
        dissolutionDate: input.dissolutionDate || null,
        status: input.dissolutionDate ? 'aufgelöst' : 'aktiv'
      });
    },
    getBands({ page, limit }) {
      const total = repository.count();
      const bands = repository.findPage({ limit, offset: (page - 1) * limit })
        .map(band => ({ ...band, status: band.dissolutionDate ? 'aufgelöst' : 'aktiv' }));
      return { bands, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
    }
  };
}
module.exports = { createBandService };
