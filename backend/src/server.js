const app = require('./app');
const env = require('./config/env');
const { testConnection, closePool } = require('./config/db');
const { initDB } = require('./database/initDB');

let server;

async function startServer() {
  try {
    if (env.isDatabaseConfigured) {
      const dbStatus = await testConnection();
      if (dbStatus.connected) {
        console.log(`[DB] ${dbStatus.message}`);
        await initDB();
      } else {
        console.warn(`[DB] Connection check failed: ${dbStatus.message}`);
      }
    } else {
      console.warn(
        '[DB] DATABASE_URL is not configured. Copy backend/.env.example to backend/.env and add your Neon connection string.'
      );
    }

    server = app.listen(env.port, () => {
      console.log(`[Server] Running in ${env.nodeEnv} mode on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await closePool();
      console.log('[Server] Closed HTTP server and database pool.');
      process.exit(0);
    });
  } else {
    await closePool();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
