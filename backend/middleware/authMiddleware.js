// Import jsonwebtoken to verify JWT tokens sent by clients
const jwt = require('jsonwebtoken');

/**
 * Middleware to protect routes by verifying the Bearer JWT token.
 */
const protect = (req, res, next) => {
  // Read the Authorization header (expected format: "Bearer <token>")
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }

  // Extract the token part after "Bearer "
  const token = authHeader.split(' ')[1];

  try {
    // Verify token signature and expiration using JWT_SECRET from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach decoded user payload (e.g., id, role) to the request object
    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid or expired token' });
  }
};

/**
 * Middleware factory to restrict route access to specific user roles.
 * Example: authorizeRoles('agent', 'admin')
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }
    return next();
  };
};

module.exports = { protect, authorizeRoles };
