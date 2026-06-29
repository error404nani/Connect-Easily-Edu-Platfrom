const express = require('express');
const { body, query, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { requireRole, requireAdmin } = require('../middleware/rbac');

const router = express.Router();

// All user routes require auth; most require admin
router.use(auth);

// GET /api/users — list users (admin only), optional filter by role
router.get('/', requireAdmin, async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { email: new RegExp(search, 'i') },
        { name: new RegExp(search, 'i') },
      ];
    }
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch users.' });
  }
});

// GET /api/users/:id — get one user (admin or self)
router.get('/:id', async (req, res) => {
  try {
    const isSelf = req.user._id.toString() === req.params.id;
    const isAdmin = req.user.role === 'Administrator';
    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'Insufficient permissions.' });
    }
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch user.' });
  }
});

// PATCH /api/users/:id — update user (admin: any; else: own profile only, no role)
router.patch(
  '/:id',
  [
    body('name').optional().trim().notEmpty(),
    body('profile').optional().isObject(),
    body('isActive').optional().isBoolean(),
    body('role').optional().isIn(User.ROLES),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const isAdmin = req.user.role === 'Administrator';
      const isSelf = req.user._id.toString() === req.params.id;
      const update = { ...req.body };
      if (!isAdmin) {
        delete update.role;
        delete update.isActive;
        if (!isSelf) return res.status(403).json({ message: 'Can only update own profile.' });
      }
      const user = await User.findByIdAndUpdate(
        req.params.id,
        update,
        { new: true, runValidators: true }
      ).select('-password');
      if (!user) return res.status(404).json({ message: 'User not found.' });
      res.json({ user });
    } catch (err) {
      res.status(500).json({ message: err.message || 'Update failed.' });
    }
  }
);

// DELETE /api/users/:id — deactivate or delete (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: 'Cannot delete your own account.' });
    }
    user.isActive = false;
    await user.save();
    res.json({ message: 'User deactivated successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Deactivation failed.' });
  }
});

module.exports = router;
