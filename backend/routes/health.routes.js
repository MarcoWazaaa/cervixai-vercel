const express = require('express');

module.exports = function createHealthRoutes({ iaAnalyzer, jsonPersistence }) {
  const router = express.Router();

  router.get('/health', (req, res) => {
    res.json({
      status: 'ready',
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/info', (req, res) => {
    res.json({
      version: '2.0.0',
      backend: 'Express.js',
      database: 'SQLite',
      persistence: 'JSON',
      aiModel: iaAnalyzer.getModelInfo(),
      files: jsonPersistence.getFileInfo(),
    });
  });

  return router;
};
