const { validateBand } = require('../validation/bandValidation');

function parsePagination(query) {
  const pageRaw = query.page ?? '1';
  const limitRaw = query.limit ?? '50';
  if (!/^[1-9]\d*$/.test(String(pageRaw)) || !/^[1-9]\d*$/.test(String(limitRaw))) {
    return { error: 'page und limit müssen positive ganze Zahlen sein.' };
  }
  const page = Number(pageRaw), limit = Number(limitRaw);
  if (!Number.isSafeInteger(page) || !Number.isSafeInteger(limit) || limit > 100) {
    return { error: 'page muss eine gültige positive Zahl sein; limit darf höchstens 100 betragen.' };
  }
  return { page, limit };
}

function createBandController(service) {
  return {
    create(req, res, next) {
      const errors = validateBand(req.body);
      if (errors.length) return res.status(400).json({ errors });
      try {
        const band = service.createBand(req.body);
        return res.status(201).json({ message: 'Band erfolgreich erfasst.', band });
      } catch (error) { return next(error); }
    },
    getAll(req, res, next) {
      const pagination = parsePagination(req.query);
      if (pagination.error) return res.status(400).json({ error: pagination.error });
      try {
        const result = service.getBands(pagination);
        if (result.pagination.total === 0) {
          return res.status(200).json({ message: 'Keine Bands vorhanden.', ...result });
        }
        return res.status(200).json(result);
      } catch (error) { return next(error); }
    }
  };
}
module.exports = { createBandController, parsePagination };
