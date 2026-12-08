/**
 * Role-based access control middleware factory.
 * Usage: router.get('/admin-only', authGuard, authorize('admin', 'agent'), handler)
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // Deny access if user is missing or their role is not in the allowed list
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission to perform this action.',
      });
    }

    // User has a permitted role; continue to the route handler
    return next();
  };
};

module.exports = authorize;
