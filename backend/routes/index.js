// Import Express Router to organize API endpoints cleanly
const express = require('express');
const router = express.Router();

// Health check endpoint to verify the SwiftParcel API is running
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'SwiftParcel API',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
