const express = require('express');

module.exports = function createAnalysisRoutes({ authenticateToken, database, iaAnalyzer, jsonPersistence }) {
  const router = express.Router();

  router.post('/analyze', authenticateToken, async (req, res) => {
    try {
      const { imageName, imageNotes } = req.body;
      const prediction = await iaAnalyzer.predict(imageName, imageNotes);

      const analysis = await database.insertAnalysis({
        imageName: imageName || `imagen-${Date.now()}`,
        notes: imageNotes || '',
        result: prediction.result,
        confidence: prediction.confidence,
        modelVersion: prediction.modelVersion,
        analyst: req.user.name,
      });

      const allAnalyses = await database.getAnalyses();
      jsonPersistence.saveAnalyses(allAnalyses);

      res.json({
        message: 'Análisis completado con el modelo de IA',
        report: analysis,
        prediction: {
          confidence: prediction.confidence,
          modelVersion: prediction.modelVersion,
        },
      });
    } catch (error) {
      console.error('Error en análisis:', error);
      res.status(500).json({ message: 'Error realizando análisis' });
    }
  });

  router.get('/historial', authenticateToken, async (req, res) => {
    try {
      const items = await database.getAnalyses();
      res.json({ items });
    } catch (error) {
      console.error('Error obteniendo historial:', error);
      res.status(500).json({ message: 'Error obteniendo historial' });
    }
  });

  router.get('/historial/:id', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const item = await database.getAnalysis(id);

      if (!item) {
        return res.status(404).json({ message: 'Análisis no encontrado' });
      }

      return res.json(item);
    } catch (error) {
      console.error('Error obteniendo análisis:', error);
      return res.status(500).json({ message: 'Error obteniendo análisis' });
    }
  });

  return router;
};
