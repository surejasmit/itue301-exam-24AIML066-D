// Import Mongoose to define schema and model
const mongoose = require('mongoose');

// Define schema for courier dispatch/origin hubs
const hubSchema = new mongoose.Schema(
  {
    // Name of the courier hub branch (e.g., "Mumbai Central Hub")
    name: {
      type: String,
      required: [true, 'Hub name is required'],
      trim: true,
    },

    // City where the hub is located
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },

    // 6-digit Indian postal code validated by regex
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      match: [/^\d{6}$/, 'Pincode must be a valid 6-digit number'],
    },

    // Indicates whether the hub is currently accepting parcel bookings
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// Bind schema to explicit collection name "Hub" (3rd argument)
module.exports = mongoose.model('Hub', hubSchema, 'Hub');
