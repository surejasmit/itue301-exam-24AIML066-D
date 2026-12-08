// Load environment variables from .env at application startup
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const registerParcelListeners = require('./listeners/parcelListener');
const apiRoutes = require('./routes');

// Initialize the Express application
const app = express();

// Connect to MongoDB before handling requests
connectDB();

// Register Node event listeners for parcel events
registerParcelListeners();

// Enable Cross-Origin Resource Sharing for frontend requests
app.use(cors());

// Parse incoming JSON request bodies into req.body
app.use(express.json());

// Mount all API routes under /api
app.use('/api', apiRoutes);

// Fallback 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

// Central error-handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error',
  });
});

// Read port from environment variables with a safe local default
const PORT = process.env.PORT || 5000;

// Start the HTTP server
app.listen(PORT, () => {
  console.log(`SwiftParcel server running on port ${PORT}`);
});
