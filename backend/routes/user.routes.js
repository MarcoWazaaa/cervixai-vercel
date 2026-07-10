const express = require('express');

module.exports = function createUserRoutes({ authenticateToken }) {
  const router = express.Router();

  router.get('/user', authenticateToken, (req, res) => {
    res.json({
      id: req.user.id,
      username: req.user.username,
      name: req.user.name,
    });
  });

  return router;
};
