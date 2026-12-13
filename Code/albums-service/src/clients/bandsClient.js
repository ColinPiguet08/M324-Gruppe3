function createBandsClient({ baseUrl = process.env.BANDS_SERVICE_URL || 'http://localhost:3001', fetchImpl = fetch } = {}) {
  return {
    async findBandById(bandId) {
      let page = 1;
      const limit = 100;
      while (true) {
        let response;
        try {
          response = await fetchImpl(`${baseUrl}/bands?page=${page}&limit=${limit}`, { headers:{accept:'application/json'} });
        } catch {
          const error = new Error('Bands-Service ist nicht erreichbar.');
          error.statusCode = 503;
          throw error;
        }
        if (!response.ok) {
          const error = new Error('Bands-Service hat eine fehlerhafte Antwort zurückgegeben.');
          error.statusCode = 502;
          throw error;
        }
        let data;
        try { data = await response.json(); }
        catch {
          const error = new Error('Antwort des Bands-Service ist ungültig.');
          error.statusCode = 502;
          throw error;
        }
        if (!data || !Array.isArray(data.bands) || !data.pagination) {
          const error = new Error('Antwort des Bands-Service hat ein unerwartetes Format.');
          error.statusCode = 502;
          throw error;
        }
        const found = data.bands.find(band => band.id === bandId);
        if (found) return found;
        if (page >= data.pagination.totalPages) return null;
        page += 1;
      }
    }
  };
}
module.exports = { createBandsClient };
