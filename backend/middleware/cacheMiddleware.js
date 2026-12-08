// Import node-cache for lightweight in-memory caching
const NodeCache = require('node-cache');

// Create a cache instance where entries expire after 300 seconds (5 minutes)
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

/**
 * Express middleware to serve cached GET responses when available.
 */
const cacheMiddleware = (keyPrefix) => {
  return (req, res, next) => {
    // Build a unique cache key from prefix and full request URL
    const key = `${keyPrefix}:${req.originalUrl}`;
    const cachedData = cache.get(key);

    // Return cached JSON immediately if found (cache hit)
    if (cachedData !== undefined) {
      return res.status(200).json(cachedData);
    }

    // Wrap res.json so successful responses are stored in cache (cache miss)
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(key, body);
      }
      return originalJson(body);
    };

    return next();
  };
};

module.exports = { cache, cacheMiddleware };
