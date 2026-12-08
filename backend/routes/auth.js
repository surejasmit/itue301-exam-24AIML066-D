// Import Express Router, bcrypt for password hashing, jwt for tokens, and Customer model
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

const ALLOWED_ROLES = ['customer', 'agent', 'admin'];

/**
 * POST /api/v1/auth/register
 * Public route to register a user.
 * - role missing or 'customer' -> creates customer.
 * - role 'agent' or 'admin' -> requires staffCode === process.env.STAFF_INVITE_CODE (else 403).
 * - any other role -> 400.
 */
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone, role, staffCode } = req.body || {};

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

    // Default to 'customer' if role is omitted or empty
    const requestedRole = role === undefined || role === '' ? 'customer' : role;

    // Reject unknown role strings immediately
    if (!ALLOWED_ROLES.includes(requestedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Allowed roles are 'customer', 'agent', or 'admin'",
      });
    }

    // Staff roles ('agent' / 'admin') require a valid STAFF_INVITE_CODE
    if (requestedRole === 'agent' || requestedRole === 'admin') {
      const expectedCode = process.env.STAFF_INVITE_CODE;
      if (!expectedCode || staffCode !== expectedCode) {
        return res.status(403).json({
          success: false,
          message: 'Invalid staff invite code',
        });
      }
    }

    // Hash password with bcrypt using 10 salt rounds
    const hashedPassword = await bcrypt.hash(password, 10);

    const customer = await Customer.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      phone: typeof phone === 'string' ? phone.trim() : undefined,
      role: requestedRole,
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
    return next(err);
  }
});

module.exports = router;
