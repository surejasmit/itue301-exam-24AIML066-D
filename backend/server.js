// 1. Load environment variables from .env first
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const registerParcelListeners = require('./listeners/parcelListener');
const apiRoutes = require('./routes');
const authRoutes = require('./routes/auth');
const hubRoutes = require('./routes/hubs');
const parcelRoutes = require('./routes/parcels');

// Initialize Express application
const app = express();

// 2. Connect to MongoDB
connectDB();

// 3. Enable CORS for cross-origin frontend requests
app.use(cors());

// 4. Log every HTTP request and its response time
app.use(requestLogger);

// 5. Parse incoming JSON request bodies
app.use(express.json());

// 6. Mount routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use('/api', apiRoutes);

// 7. Handle unmatched routes with 404 JSON
app.use(notFound);

// 8. Global error handler (must be registered last)
app.use(errorHandler);

// 9. Register event listeners and start listening on process.env.PORT
registerParcelListeners();
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`SwiftParcel server running on port ${PORT}`);
});
