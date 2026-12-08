// Import node-cache for fast in-memory key-value caching
const NodeCache = require('node-cache');

// Create a single shared cache instance where entries expire after 60 seconds
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
