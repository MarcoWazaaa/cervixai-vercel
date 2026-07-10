const jwt = require('jsonwebtoken');

function createAuthMiddleware(jwtSecret) {
  return function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Token no proporcionado' });
    }

    try {
      const payload = jwt.verify(token, jwtSecret);
      req.user = payload;
      return next();
    } catch (err) {
      return res.status(403).json({ message: 'Token inválido o expirado' });
    }
  };
}

module.exports = { createAuthMiddleware };
