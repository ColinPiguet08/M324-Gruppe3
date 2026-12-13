const express = require('express');
function createBandRoutes(controller) {
  const router = express.Router();
  router.post('/', controller.create);
  router.get('/', controller.getAll);
  return router;
}
module.exports = { createBandRoutes };
