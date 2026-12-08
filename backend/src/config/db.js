const { Pool } = require('pg');
const env = require('./env');
const ApiError = require('../utils/ApiError');

let pool = null;

/**
 * Determine whether SSL should be enabled for the PostgreSQL connection.
 * Neon requires SSL, while local Postgres instances typically do not.
 */
function shouldUseSsl(connectionString) {
  if (!connectionString) return false;
  if (connectionString.includes('sslmode=require') || connectionString.includes('neon.tech')) {
    return true;
  }
  const isLocal =
    connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
  return !isLocal;
}

/**
 * Return a lazily created singleton pg Pool instance.
 */
function getPool() {
  if (!env.isDatabaseConfigured) {
    throw new ApiError(
      503,
      'Database is not configured. Add a valid DATABASE_URL to backend/.env.'
    );
  }

  if (!pool) {
    pool = new Pool({
      connectionString: env.databaseUrl,
      ssl: shouldUseSsl(env.databaseUrl) ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    pool.on('error', (err) => {
      console.error('Unexpected PostgreSQL pool error:', err.message);
    });
  }

  return pool;
}

/**
 * Execute a parameterized SQL query using the shared connection pool.
 */
async function query(text, params = []) {
  const activePool = getPool();
  return activePool.query(text, params);
}

/**
 * Verify connectivity to the configured PostgreSQL / Neon database.
 */
async function testConnection() {
  if (!env.isDatabaseConfigured) {
    return {
      configured: false,
      connected: false,
      message: 'DATABASE_URL is not configured in backend/.env',
    };
  }

  try {
    const result = await query('SELECT NOW() AS current_time');
    return {
      configured: true,
      connected: true,
      timestamp: result.rows[0]?.current_time,
      message: 'Connected to PostgreSQL database successfully',
    };
  } catch (error) {
    return {
      configured: true,
      connected: false,
      message: error.message,
    };
  }
}

/**
 * Gracefully close the database pool during shutdown.
 */
async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

module.exports = {
  getPool,
  query,
  testConnection,
  closePool,
};
