// Import Express Router, models, event emitter, and middleware
const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

// Allowed linear delivery lifecycle progression for agent status updates
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

/**
 * Helper to compute shipping charge on the server (never trust client price).
 * Base 50 + 20 per kg; express adds 50% (1.5x); rounded to nearest integer.
 */
const calculateCharge = (weightKg, serviceType) => {
  let amount = 50 + 20 * weightKg;
  if (serviceType === 'express') {
    amount *= 1.5;
  }
  return Math.round(amount);
};

/**
 * Helper to generate a tracking ID like "SP1733640000123456".
 */
const generateTrackingId = () => {
  const randomDigits = Math.floor(100 + Math.random() * 900); // 3 random digits (100-999)
  return `SP${Date.now()}${randomDigits}`;
};

/**
 * POST /api/v1/parcels
 * Customer-only route to book a new parcel.
 */
router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;

      // (a) Verify the origin hub exists and is currently operational
      const originHub = await Hub.findById(originHubId);
      if (!originHub || !originHub.isOperational) {
        return res.status(400).json({
          success: false,
          message: 'Origin hub does not exist or is currently non-operational',
        });
      }

      // (b) Compute charge strictly on the server (ignore any client-sent charge)
      const charge = calculateCharge(weightKg, serviceType);

      // (c) Generate unique tracking ID
      const trackingId = generateTrackingId();

      // (d) Save parcel with authenticated customer's ID
      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId,
        destinationCity: destinationCity.trim(),
        weightKg,
        serviceType,
        charge,
      });

      // Look up logged-in customer's email for the booking notification event
      const customer = await Customer.findById(req.user.id).select('email').lean();

      // Emit 'parcel-booked' BEFORE sending 201; do NOT await listener work
      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer ? customer.email : null,
      });

      return res.status(201).json({
        success: true,
        data: parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * GET /api/v1/parcels/all
 * Agent/Admin route to view all parcels newest-first with customer and hub details.
 */
router.get('/all', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/v1/parcels/my
 * Customer-only route to fetch the logged-in customer's parcels newest-first.
 */
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Authenticated owner can cancel a parcel only while its status is 'booked'.
 */
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    // Compare ObjectId as string against req.user.id from JWT
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcel',
      });
    }

    // Cancellation is permitted only before dispatch ('booked')
    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel in '${parcel.status}' status. Only 'booked' parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/parcels/:id/status
 * Agent/Admin route to advance a parcel strictly one step forward along FLOW.
 */
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    // Terminal states cannot transition further
    if (parcel.status === 'cancelled' || parcel.status === 'delivered') {
      return res.status(400).json({
        success: false,
        message: `Parcel is already '${parcel.status}' and its status cannot be changed.`,
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(status);

    // Reject unknown statuses, same-state moves, backward moves, or skipped steps
    if (nextIndex !== currentIndex + 1) {
      const expectedNext = FLOW[currentIndex + 1];
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${status}'. Next allowed status is '${expectedNext}'.`,
      });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/v1/parcels/:id
 * Admin-only route to permanently delete a parcel from MongoDB (404 if missing).
 */
router.delete('/:id', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findByIdAndDelete(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Parcel deleted permanently',
      data: { id: parcel._id },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
