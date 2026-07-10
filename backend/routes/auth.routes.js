const express = require('express');
const jwt = require('jsonwebtoken');

module.exports = function createAuthRoutes({ jwtSecret, database }) {
  const router = express.Router();

  router.post('/login', async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: 'Usuario y contraseña requeridos' });
      }

      const user = await database.getUser(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: 'Credenciales incorrectas' });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, name: user.name },
        jwtSecret,
        { expiresIn: '4h' }
      );

      return res.json({
        token,
        user: { id: user.id, username: user.username, name: user.name },
      });
    } catch (error) {
      console.error('Error en login:', error);
      return res.status(500).json({ message: 'Error en servidor' });
    }
  });

  return router;
};
