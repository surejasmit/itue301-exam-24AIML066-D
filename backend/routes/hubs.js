// Import Express Router, Hub Mongoose model, cache, and auth middleware
const express = require('express');
const Hub = require('../models/Hub');
const cache = require('../utils/cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Single cache key used for the full list of hubs
const HUBS_CACHE_KEY = 'hubs:all';

/**
 * Helper function to fetch all hubs from MongoDB as plain JS objects.
 */
const getAllHubsFromDB = async () => {
  return Hub.find().sort({ city: 1, name: 1 }).lean();
};

/**
 * GET /api/v1/hubs
 * Public route returning all courier hubs, served from node-cache when available.
 */
router.get('/', async (req, res, next) => {
  try {
    // 1. Check in-memory cache first
    const cachedHubs = cache.get(HUBS_CACHE_KEY);

    if (cachedHubs !== undefined) {
      // Cache HIT: return cached data immediately without querying MongoDB
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        data: cachedHubs,
      });
    }

    // 2. Cache MISS: query MongoDB, save result in cache for 60s, and return
    const hubs = await getAllHubsFromDB();
    cache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      data: hubs,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/hubs/:id
 * Agent/Admin route to toggle a hub's isOperational status and invalidate the hubs cache.
 */
router.patch('/:id', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    // Flip operational flag and persist the updated document
    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate cached hub list so the next GET /hubs fetches fresh data (MISS)
    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      data: hub,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
