// Import Express Router and Hub Mongoose model
const express = require('express');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

/**
 * Helper function to fetch all hubs from MongoDB.
 * Kept separate so caching (node-cache) can wrap it cleanly later.
 */
const getAllHubsFromDB = async () => {
  return Hub.find().sort({ city: 1, name: 1 });
};

/**
 * GET /api/v1/hubs
 * Public route returning all courier hubs.
 */
router.get('/', async (req, res, next) => {
  try {
    const hubs = await getAllHubsFromDB();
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
 * Agent-only route to toggle a hub's isOperational status.
 */
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    // Look up hub by MongoDB _id (invalid id format throws CastError -> 400 in errorHandler)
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

    return res.status(200).json({
      success: true,
      data: hub,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
