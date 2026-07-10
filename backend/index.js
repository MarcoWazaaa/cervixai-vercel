const express = require('express');
const cors = require('cors');

const database = require('./modules/database');
const jsonPersistence = require('./modules/json-persistence');
const iaAnalyzer = require('./modules/ia-analyzer');
const { createAuthMiddleware } = require('./middleware/auth');

const createHealthRoutes = require('./routes/health.routes');
const createAuthRoutes = require('./routes/auth.routes');
const createUserRoutes = require('./routes/user.routes');
const createDashboardRoutes = require('./routes/dashboard.routes');
const createAnalysisRoutes = require('./routes/analysis.routes');

const app = express();
const port = process.env.PORT || 4000;
const jwtSecret = process.env.JWT_SECRET || 'cervix-ai-secret';

let isReady = false;
let server;

app.use(cors());
app.use(express.json());

async function initializeBackend() {
  try {
    console.log('\n🚀 Inicializando CervixAI Backend...\n');

    await database.initialize();
    await iaAnalyzer.loadModel();

    const savedAnalyses = jsonPersistence.loadAnalyses();
    console.log(`✓ Análisis cargados del JSON: ${savedAnalyses.length}`);

    isReady = true;
    console.log('✓ Backend listo para recibir solicitudes\n');
  } catch (error) {
    console.error('✗ Error inicializando backend:', error);
    process.exit(1);
  }
}

app.use((req, res, next) => {
  if (!isReady && req.path !== '/api/health') {
    return res.status(503).json({ message: 'Backend inicializando...' });
  }
  next();
});

const authenticateToken = createAuthMiddleware(jwtSecret);

app.use('/api', createHealthRoutes({ iaAnalyzer, jsonPersistence }));
app.use('/api', createAuthRoutes({ jwtSecret, database }));
app.use('/api', createUserRoutes({ authenticateToken }));
app.use('/api', createDashboardRoutes({ authenticateToken, database, iaAnalyzer }));
app.use('/api', createAnalysisRoutes({ authenticateToken, database, iaAnalyzer, jsonPersistence }));

app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  console.error('Error interno:', err);
  res.status(500).json({ message: 'Error interno del servidor' });
});

process.on('SIGTERM', async () => {
  console.log('\n📴 Cerrando servidor...');
  if (server) {
    server.close();
  }
  await database.close();
  process.exit(0);
});

async function startServer() {
  await initializeBackend();

  server = app.listen(port, () => {
    console.log(`\n✓ Backend escuchando en http://localhost:${port}`);
    console.log('✓ Endpoints disponibles:');
    console.log('   - POST   /api/login');
    console.log('   - GET    /api/dashboard');
    console.log('   - POST   /api/analyze');
    console.log('   - GET    /api/historial');
    console.log('   - GET    /api/statistics');
    console.log('   - GET    /api/info\n');
  });
}

startServer().catch((error) => {
  console.error('✗ Error iniciando servidor:', error);
  process.exit(1);
});
