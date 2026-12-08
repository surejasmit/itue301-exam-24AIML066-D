const { query, testConnection, closePool } = require('../config/db');
const env = require('../config/env');

const CREATE_ITEMS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS items (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category VARCHAR(80) NOT NULL DEFAULT 'General',
    status VARCHAR(40) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

/**
 * Initialize generic database tables if they do not already exist.
 */
async function initDB() {
  if (!env.isDatabaseConfigured) {
    console.warn(
      '[DB] Skipping table initialization: DATABASE_URL is not configured in backend/.env.'
    );
    return { initialized: false, reason: 'DATABASE_URL not configured' };
  }

  await query(CREATE_ITEMS_TABLE_SQL);
  console.log('[DB] Verified/created "items" table.');
  return { initialized: true };
}

if (require.main === module) {
  (async () => {
    try {
      const status = await testConnection();
      if (!status.connected) {
        console.error(`[DB] Connection check failed: ${status.message}`);
        process.exitCode = 1;
        return;
      }

      console.log(`[DB] ${status.message}`);
      await initDB();
      console.log('[DB] Database initialization complete.');
    } catch (error) {
      console.error('[DB] Initialization error:', error.message);
      process.exitCode = 1;
    } finally {
      await closePool();
    }
  })();
}

module.exports = {
  initDB,
};
