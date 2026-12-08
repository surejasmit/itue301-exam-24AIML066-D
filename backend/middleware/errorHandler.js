/**
 * 404 Not Found handler for unmatched routes.
 */
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

/**
 * Global Express error-handling middleware (4 parameters: err, req, res, next).
 * Normalizes Mongoose errors and unexpected failures into { success: false, message }
 * without exposing stack traces.
 */
const errorHandler = (err, req, res, next) => {
  // 1. Mongoose schema validation errors -> 400 with list of validation messages
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages,
    });
  }

  // 2. MongoDB duplicate key error (e.g., duplicate email or trackingId) -> 409 Conflict
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue || err.keyPattern || {})[0];
    const message =
      duplicateField === 'email'
        ? 'Email already registered'
        : `Duplicate value for ${duplicateField || 'unique field'}`;

    return res.status(409).json({
      success: false,
      message,
    });
  }

  // 3. Mongoose invalid ObjectId error -> 400 Bad Request
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid id',
    });
  }

  // 4. Fallback for any other unhandled errors -> 500 (never expose err.stack)
  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal server error' : err.message,
  });
};

module.exports = { notFound, errorHandler };
