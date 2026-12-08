// Import jsonwebtoken to verify incoming JWT access tokens
const jwt = require('jsonwebtoken');

/**
 * Authentication guard middleware.
 * Reads "Authorization: Bearer <token>", verifies it, and attaches req.user = { id, role }.
 */
const authGuard = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Reject request if Authorization header is missing or not in Bearer format
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Authorization Bearer token is missing.',
    });
  }

  // Extract token string after "Bearer "
  const token = authHeader.split(' ')[1];

  try {
    // Verify signature and expiration against JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach minimal identity payload used by downstream routes and authorize()
    req.user = { id: decoded.id, role: decoded.role };
    return next();
  } catch (error) {
    // Return 401 if token is tampered with or expired
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
    });
  }
};

module.exports = authGuard;
