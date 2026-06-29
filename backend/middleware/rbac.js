const { ROLES } = require('../models/User');

/**
 * Require at least one of the given roles.
 * Use after auth middleware.
 */
const requireRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    if (!allowedRoles.length || allowedRoles.includes(req.user.role)) {
      return next();
    }
    res.status(403).json({ message: 'Insufficient permissions for this action.' });
  };
};

const requireAdmin = requireRole(['Administrator']);
const requireFaculty = requireRole(['Faculty', 'Administrator']);
const requireFacultyOrAdmin = requireFaculty;

module.exports = { requireRole, requireAdmin, requireFaculty, requireFacultyOrAdmin };
