// Import Mongoose to define schema and model
const mongoose = require('mongoose');

// Define schema for users/customers of SwiftParcel
const customerSchema = new mongoose.Schema(
  {
    // Full name of the user (required)
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },

    // Unique login email, automatically trimmed and converted to lowercase
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Hashed password; select: false excludes it from query results by default
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },

    // Optional contact phone number
    phone: {
      type: String,
      trim: true,
    },

    // Access control role restricting allowed actions
    role: {
      type: String,
      enum: ['customer', 'agent', 'admin'],
      default: 'customer',
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// Bind schema to explicit collection name "Customer" (3rd argument)
module.exports = mongoose.model('Customer', customerSchema, 'Customer');
