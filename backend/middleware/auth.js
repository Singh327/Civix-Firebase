const asyncHandler = require('express-async-handler');

// Citizen: can only create complaints
const requireCitizen = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.role !== 'citizen') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Citizen role required.',
      error: `Role '${req.user.role}' is not authorized`
    });
  }
  next();
};

// Official: can assign complaints to volunteers
const requireOfficial = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.role !== 'official') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Official role required.',
      error: `Role '${req.user.role}' is not authorized`
    });
  }
  next();
};

// Volunteer: can view and resolve assigned complaints
const requireVolunteer = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.role !== 'volunteer') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Volunteer role required.',
      error: `Role '${req.user.role}' is not authorized`
    });
  }
  next();
};

// Admin: can view all complaints
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin role required.',
      error: `Role '${req.user.role}' is not authorized`
    });
  }
  next();
};

// Multiple roles allowed
const requireRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
        error: 'User not authenticated'
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${roles.join(', ')}`,
        error: `Role '${req.user.role}' is not authorized`
      });
    }
    next();
  };
};

const authorize = requireRoles;

// Ownership check
const checkOwnership = (resourceField = 'created_by') => {
  return (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
      return next();
    }
    if (req[resourceField] && req[resourceField].toString() === req.user.id) {
      return next();
    }
    return res.status(403).json({
      success: false,
      message: 'Not authorized to access this resource',
      error: 'You do not have permission to perform this action'
    });
  };
};

// Single-role middleware
const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
        error: 'User not authenticated'
      });
    }
    if (req.user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `Access denied. ${role.charAt(0).toUpperCase() + role.slice(1)} role required.`,
        error: `User role '${req.user.role}' is not authorized`
      });
    }
    next();
  };
};

module.exports = {
  requireRole,
  requireCitizen,
  requireOfficial,
  requireVolunteer,
  requireAdmin,
  requireRoles,
  authorize,
  checkOwnership
};
