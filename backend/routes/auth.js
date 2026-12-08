// Import Express Router, bcrypt for password hashing, jwt for tokens, and Customer model
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

/**
 * POST /api/v1/auth/register
 * Public route to register a new customer account.
 */
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};

    // Basic input presence check before hashing or saving
    if (
      typeof name !== 'string' ||
      name.trim().length === 0 ||
      typeof email !== 'string' ||
      email.trim().length === 0 ||
      typeof password !== 'string' ||
      password.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    // Hash password with bcrypt using 10 salt rounds
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create customer; role is hardcoded to 'customer' to ignore any client-supplied role
    const customer = await Customer.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      phone: typeof phone === 'string' ? phone.trim() : undefined,
      role: 'customer',
    });

    // Return 201 Created without exposing the password field
    return res.status(201).json({
      success: true,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        role: customer.role,
      },
    });
  } catch (err) {
    // Forward Mongoose errors (e.g., 11000 duplicate email, ValidationError) to global errorHandler
    return next(err);
  }
});

/**
 * POST /api/v1/auth/login
 * Public route to authenticate a customer/agent/admin and issue a 1h JWT.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    // Ensure both email and password were sent
    if (
      typeof email !== 'string' ||
      email.trim().length === 0 ||
      typeof password !== 'string' ||
      password.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // Explicitly select '+password' because password has select: false in Customer schema
    const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select(
      '+password'
    );

    // Reject if account does not exist or password does not match the stored bcrypt hash
    if (!customer || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Issue JWT containing only id and role, expiring in 1 hour
    const token = jwt.sign(
      { id: customer._id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Return token and safe customer profile (no password)
    return res.status(200).json({
      success: true,
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        role: customer.role,
      },
    });
  } catch (err) {
    // Forward unexpected errors to global errorHandler
    return next(err);
  }
});

module.exports = router;
