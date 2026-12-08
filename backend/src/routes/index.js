const express = require('express');
const { testConnection } = require('../config/db');
const { sendSuccess } = require('../utils/responseFormatter');
const asyncHandler = require('../utils/asyncHandler');
const itemRoutes = require('./itemRoutes');

const router = express.Router();

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    const dbStatus = await testConnection();
    sendSuccess(res, 200, 'API server is running.', {
      server: 'up',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    });
  })
);

router.use('/items', itemRoutes);

module.exports = router;
