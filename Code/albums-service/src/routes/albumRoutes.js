const express = require('express');
function createAlbumRoutes(controller) {
  const router = express.Router();
  router.post('/', controller.create);
  router.get('/', controller.getAll);
  return router;
}
module.exports = { createAlbumRoutes };
