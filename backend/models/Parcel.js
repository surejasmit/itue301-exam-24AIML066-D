// Import Mongoose to define schema and model
const mongoose = require('mongoose');

// Define schema for courier parcel bookings
const parcelSchema = new mongoose.Schema(
  {
    // Unique tracking identifier generated for each parcel
    trackingId: {
      type: String,
      required: [true, 'Tracking ID is required'],
      unique: true,
      trim: true,
    },

    // Reference to the Customer who booked the parcel
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
    },

    // Reference to the origin Hub where the parcel is dropped off
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'Origin Hub ID is required'],
    },

    // Target delivery city
    destinationCity: {
      type: String,
      required: [true, 'Destination city is required'],
      trim: true,
    },

    // Parcel weight in kilograms (allowed range: 0.1 kg to 30 kg)
    weightKg: {
      type: Number,
      required: [true, 'Weight in kg is required'],
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [30, 'Weight cannot exceed 30 kg'],
    },

    // Delivery speed tier
    serviceType: {
      type: String,
      enum: ['standard', 'express'],
      default: 'standard',
    },

    // Calculated shipping cost (non-negative)
    charge: {
      type: Number,
      min: [0, 'Charge cannot be negative'],
    },

    // Current lifecycle state of the parcel
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// Compound index to speed up fetching a customer's parcels sorted newest-first
parcelSchema.index({ customerId: 1, createdAt: -1 });

// Bind schema to explicit collection name "Parcel" (3rd argument)
module.exports = mongoose.model('Parcel', parcelSchema, 'Parcel');
