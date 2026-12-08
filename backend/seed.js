// Load environment variables before connecting to MongoDB
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

// Sample hub data across major western Indian cities (one hub is non-operational)
const hubsData = [
  {
    name: 'Mumbai Central Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Pune Shivajinagar Hub',
    city: 'Pune',
    pincode: '411005',
    isOperational: true,
  },
  {
    name: 'Ahmedabad Navrangpura Hub',
    city: 'Ahmedabad',
    pincode: '380009',
    isOperational: true,
  },
  {
    name: 'Vadodara Alkapuri Hub',
    city: 'Vadodara',
    pincode: '390007',
    isOperational: false, // Marked non-operational for testing inactive-hub handling
  },
];

/**
 * Seeds hubs, one agent user, and one customer user into MongoDB.
 */
const seedDatabase = async () => {
  try {
    // 1. Connect to MongoDB using config/db.js
    await connectDB();

    // 2. Remove existing hubs so re-running seed.js stays clean and predictable
    await Hub.deleteMany({});
    console.log('Cleared existing hubs.');

    // 3. Insert the 4 hub records
    const createdHubs = await Hub.insertMany(hubsData);
    console.log(`Inserted ${createdHubs.length} hubs:`);
    createdHubs.forEach((hub) => {
      console.log(` - ${hub.name} (${hub.city}, ${hub.pincode}) | Operational: ${hub.isOperational}`);
    });

    // 4. Create default agent account if it does not already exist
    const agentEmail = 'agent@swiftparcel.com';
    const existingAgent = await Customer.findOne({ email: agentEmail });

    if (!existingAgent) {
      // Hash password with bcrypt (10 salt rounds) before saving
      const hashedAgentPassword = await bcrypt.hash('Agent@123', 10);
      const agent = await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        password: hashedAgentPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log(`Created agent account: ${agent.email} (role: ${agent.role})`);
    } else {
      console.log(`Agent account already exists: ${existingAgent.email}`);
    }

    // 5. Create default customer account if it does not already exist
    const customerEmail = 'customer@swiftparcel.com';
    const existingCustomer = await Customer.findOne({ email: customerEmail });

    if (!existingCustomer) {
      // Hash customer password with bcrypt before saving
      const hashedCustomerPassword = await bcrypt.hash('Customer@123', 10);
      const customer = await Customer.create({
        name: 'Demo Customer',
        email: customerEmail,
        password: hashedCustomerPassword,
        phone: '9123456780',
        role: 'customer',
      });
      console.log(`Created customer account: ${customer.email} (role: ${customer.role})`);
    } else {
      console.log(`Customer account already exists: ${existingCustomer.email}`);
    }
  } catch (error) {
    // Print any error encountered during seeding
    console.error(`Seeding error: ${error.message}`);
    process.exitCode = 1;
  } finally {
    // 6. Always close the MongoDB connection when finished
    await mongoose.disconnect();
    console.log('MongoDB disconnected.');
  }
};

// Execute the seed script
seedDatabase();
