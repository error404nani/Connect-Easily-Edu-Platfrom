const express = require('express');
const Inquiry = require('../models/Inquiry');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { requireRole, requireFaculty } = require('../middleware/rbac');
const { body, validationResult } = require('express-validator');

const router = express.Router();

router.use(auth);

// GET /api/inquiries — list: students see own; faculty/admin see all (optional filters)
router.get('/', async (req, res) => {
  try {
    const { status, courseRef } = req.query;
    const filter = {};
    if (req.user.role === 'Student') {
      filter.askedBy = req.user._id;
    }
    if (req.user.role === 'Faculty') {
      filter.$or = [{ assignedTo: req.user._id }, { assignedTo: null }];
    }
    if (status) filter.status = status;
    if (courseRef) filter.courseRef = courseRef;
    const inquiries = await Inquiry.find(filter)
      .populate('askedBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('response.respondedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ inquiries });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch inquiries.' });
  }
});

// GET /api/inquiries/:id
router.get('/:id', async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id)
      .populate('askedBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('response.respondedBy', 'name email');
    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found.' });
    const isOwner = inquiry.askedBy._id.toString() === req.user._id.toString();
    const canRespond = ['Faculty', 'Administrator'].includes(req.user.role);
    if (!isOwner && !canRespond) {
      return res.status(403).json({ message: 'Insufficient permissions.' });
    }
    res.json({ inquiry });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch inquiry.' });
  }
});

// POST /api/inquiries — students (and faculty) can ask
router.post(
  '/',
  [
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('courseRef').optional().trim(),
    body('assignedTo').optional().isMongoId(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      let assignedTo = null;
      if (req.body.assignedTo) {
        const faculty = await User.findById(req.body.assignedTo).select('role');
        if (!faculty || !['Faculty', 'Administrator'].includes(faculty.role)) {
          return res.status(400).json({ message: 'Invalid faculty selected.' });
        }
        assignedTo = req.body.assignedTo;
      }
      const inquiry = await Inquiry.create({
        title: req.body.title,
        description: req.body.description,
        courseRef: req.body.courseRef || '',
        askedBy: req.user._id,
        assignedTo: assignedTo || undefined,
      });
      const populated = await Inquiry.findById(inquiry._id)
        .populate('askedBy', 'name email')
        .populate('assignedTo', 'name email');
      res.status(201).json({ inquiry: populated });
    } catch (err) {
      res.status(500).json({ message: err.message || 'Failed to create inquiry.' });
    }
  }
);

// PATCH /api/inquiries/:id/respond — Faculty/Admin respond
router.patch(
  '/:id/respond',
  requireFaculty,
  [body('responseText').trim().notEmpty()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const inquiry = await Inquiry.findById(req.params.id);
      if (!inquiry) return res.status(404).json({ message: 'Inquiry not found.' });
      inquiry.response = {
        text: req.body.responseText,
        respondedBy: req.user._id,
        respondedAt: new Date(),
      };
      inquiry.status = 'answered';
      await inquiry.save();
      const populated = await Inquiry.findById(inquiry._id)
        .populate('askedBy', 'name email')
        .populate('response.respondedBy', 'name email');
      res.json({ inquiry: populated });
    } catch (err) {
      res.status(500).json({ message: err.message || 'Failed to respond.' });
    }
  }
);

// PATCH /api/inquiries/:id/status — close/reopen (Faculty/Admin or owner for close)
router.patch('/:id/status', [body('status').isIn(['open', 'answered', 'closed'])], async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found.' });
    const isFacultyOrAdmin = ['Faculty', 'Administrator'].includes(req.user.role);
    const isOwner = inquiry.askedBy.toString() === req.user._id.toString();
    if (!isFacultyOrAdmin && !(isOwner && req.body.status === 'closed')) {
      return res.status(403).json({ message: 'Cannot update status.' });
    }
    inquiry.status = req.body.status;
    await inquiry.save();
    res.json({ inquiry });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Update failed.' });
  }
});

module.exports = router;
