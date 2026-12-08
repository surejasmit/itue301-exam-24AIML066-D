// Load environment variables from .env into process.env
require('dotenv').config();

// Import Mongoose ODM to connect and interact with MongoDB
const mongoose = require('mongoose');

/**
 * Connects the application to MongoDB using the MONGO_URI environment variable.
 */
const connectDB = async () => {
  // Ensure MONGO_URI is provided so credentials are never hardcoded in source code
  if (!process.env.MONGO_URI) {
    console.error('MongoDB connection failed: MONGO_URI is not defined in .env');
    process.exit(1);
  }

  try {
    // Establish connection to MongoDB using the URI from environment variables
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // Log connected host name on success
    console.log(`MongoDB connected successfully: ${conn.connection.host}`);
  } catch (error) {
    // Log the failure reason and stop the process if the database is unreachable
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
