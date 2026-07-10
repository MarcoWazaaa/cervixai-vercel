const express = require('express');

module.exports = function createDashboardRoutes({ authenticateToken, database, iaAnalyzer }) {
  const router = express.Router();

  router.get('/dashboard', authenticateToken, async (req, res) => {
    try {
      const stats = await database.getStats();
      const analyses = await database.getAnalyses();
      const lastAnalysis = analyses[0] || null;
      const modelInfo = iaAnalyzer.getModelInfo();

      const summary = {
        totalAnalyses: stats.totalAnalyses,
        positiveCount: stats.positiveCount,
        negativeCount: stats.negativeCount,
        avgConfidence: stats.avgConfidence,
        lastAnalysis,
      };

      res.json({
        summary,
        modelInfo,
        recommendations: '✓ Datos persistentes en SQLite y JSON',
      });
    } catch (error) {
      console.error('Error en dashboard:', error);
      res.status(500).json({ message: 'Error obteniendo dashboard' });
    }
  });

  return router;
};
