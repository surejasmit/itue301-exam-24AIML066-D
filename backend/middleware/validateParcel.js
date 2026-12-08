/**
 * Validates POST parcel creation payload BEFORE any database query runs.
 * Checks: destinationCity (non-empty string), weightKg (number),
 * serviceType ('standard' | 'express'), and originHubId (present).
 */
const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body || {};
  const errors = [];

  // destinationCity must be a non-empty string
  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    errors.push('destinationCity must be a non-empty string');
  }

  // weightKg must be a valid finite number (reject strings, null, NaN)
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    errors.push('weightKg must be a valid number');
  }

  // serviceType must be either 'standard' or 'express'
  if (!['standard', 'express'].includes(serviceType)) {
    errors.push("serviceType must be either 'standard' or 'express'");
  }

  // originHubId must be provided
  if (!originHubId || (typeof originHubId === 'string' && originHubId.trim().length === 0)) {
    errors.push('originHubId is required');
  }

  // Short-circuit with 400 Bad Request before hitting MongoDB
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join('; '),
    });
  }

  return next();
};

module.exports = validateParcel;
