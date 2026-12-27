const http = require('http');
const { env, validateProductionEnv } = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { createApp } = require('./app');
const { ensureDemoMatch, startSimulator, stopSimulator } = require('./simulator/demoSimulator');
const { ensureTeamsAndPlayersSeeded } = require('./modules/teams/team.service');
const { ensureDemoFanUser } = require('./modules/auth/auth.service');
const { attachWebSocketServer } = require('./realtime/websocket.server');

async function startServer() {
  validateProductionEnv();

  if (env.mongoUri) {
    await connectDB(env.mongoUri);
    console.log('[DB] Connected to MongoDB');
    await ensureTeamsAndPlayersSeeded();
    await ensureDemoFanUser();
    await ensureDemoMatch();
    startSimulator();
    console.log('[Simulator] Demo match simulator started');
  } else {
    console.warn('[DB] MONGO_URI not set; starting server without database connection (development mode)');
  }

  const app = createApp();
  const server = http.createServer(app);
  const { wss } = attachWebSocketServer(server);

  server.listen(env.port, () => {
    console.log(`[Server] Listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async () => {
    console.log('[Server] Shutting down...');
    stopSimulator();
    wss.close();
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  return server;
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('[Startup Error]', err.message);
    process.exit(1);
  });
}

module.exports = { startServer };

