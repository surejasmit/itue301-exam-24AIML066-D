// Load environment variables before connecting to MongoDB
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const Parcel = require('./models/Parcel');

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
 * Seeds hubs, one agent user, one customer user, and starter parcels into MongoDB.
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

    // 4b. Create default admin account if it does not already exist
    const adminEmail = 'admin@swiftparcel.com';
    const existingAdmin = await Customer.findOne({ email: adminEmail });

    if (!existingAdmin) {
      const hashedAdminPassword = await bcrypt.hash('Admin@123', 10);
      const admin = await Customer.create({
        name: 'SwiftParcel Admin',
        email: adminEmail,
        password: hashedAdminPassword,
        phone: '9998887770',
        role: 'admin',
      });
      console.log(`Created admin account: ${admin.email} (role: ${admin.role})`);
    } else {
      console.log(`Admin account already exists: ${existingAdmin.email}`);
    }

    // 5. Create default customer account if it does not already exist
    const customerEmail = 'customer@swiftparcel.com';
    let customer = await Customer.findOne({ email: customerEmail });

    if (!customer) {
      // Hash customer password with bcrypt before saving
      const hashedCustomerPassword = await bcrypt.hash('Customer@123', 10);
      customer = await Customer.create({
        name: 'Demo Customer',
        email: customerEmail,
        password: hashedCustomerPassword,
        phone: '9123456780',
        role: 'customer',
      });
      console.log(`Created customer account: ${customer.email} (role: ${customer.role})`);
    } else {
      console.log(`Customer account already exists: ${customer.email}`);
    }

    // 6. Seed starter parcels for the demo customer if no parcels exist yet
    const existingParcelsCount = await Parcel.countDocuments();
    if (existingParcelsCount === 0 && createdHubs.length >= 3) {
      const baseTime = Date.now();
      const sampleParcels = [
        {
          trackingId: `SP${baseTime}101`,
          customerId: customer._id,
          originHubId: createdHubs[0]._id,
          destinationCity: 'Pune',
          weightKg: 2.5,
          serviceType: 'express',
          charge: Math.round((50 + 20 * 2.5) * 1.5),
          status: 'booked',
        },
        {
          trackingId: `SP${baseTime + 1}202`,
          customerId: customer._id,
          originHubId: createdHubs[1]._id,
          destinationCity: 'Ahmedabad',
          weightKg: 4,
          serviceType: 'standard',
          charge: Math.round(50 + 20 * 4),
          status: 'in-transit',
        },
        {
          trackingId: `SP${baseTime + 2}303`,
          customerId: customer._id,
          originHubId: createdHubs[2]._id,
          destinationCity: 'Mumbai',
          weightKg: 1.5,
          serviceType: 'standard',
          charge: Math.round(50 + 20 * 1.5),
          status: 'delivered',
        },
      ];

      const insertedParcels = await Parcel.insertMany(sampleParcels);
      console.log(`Inserted ${insertedParcels.length} sample parcels for ${customer.email}`);
    } else {
      console.log(`Parcels already present (${existingParcelsCount}), skipping parcel seed.`);
    }
  } catch (error) {
    // Print any error encountered during seeding
    console.error(`Seeding error: ${error.message}`);
    process.exitCode = 1;
  } finally {
    // 7. Always close the MongoDB connection when finished
    await mongoose.disconnect();
    console.log('MongoDB disconnected.');
  }
};

// Execute the seed script
seedDatabase();
