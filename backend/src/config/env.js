const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const rawDatabaseUrl = (process.env.DATABASE_URL || '').trim();
const isPlaceholderUrl =
  !rawDatabaseUrl ||
  rawDatabaseUrl.includes('USER:PASSWORD@HOST') ||
  rawDatabaseUrl.includes('ep-example');

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  databaseUrl: rawDatabaseUrl,
  isDatabaseConfigured: Boolean(rawDatabaseUrl) && !isPlaceholderUrl,
};

module.exports = env;
