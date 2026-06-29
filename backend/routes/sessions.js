const express = require('express');
const SessionRequest = require('../models/SessionRequest');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { requireRole, requireFaculty } = require('../middleware/rbac');
const { body, validationResult } = require('express-validator');

const router = express.Router();

router.use(auth);

// GET /api/sessions — list: student sees own; faculty sees requests to them; admin sees all
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (req.user.role === 'Student') filter.student = req.user._id;
    else if (req.user.role === 'Faculty') filter.instructor = req.user._id;
    if (status) filter.status = status;
    const sessions = await SessionRequest.find(filter)
      .populate('student', 'name email')
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 });
    res.json({ sessions });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch sessions.' });
  }
});

// GET /api/sessions/faculty — list faculty for student to pick instructor
router.get('/faculty', async (req, res) => {
  try {
    const faculty = await User.find({ role: 'Faculty', isActive: true })
      .select('name email profile')
      .sort({ name: 1 });
    res.json({ faculty });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch faculty.' });
  }
});

// GET /api/sessions/:id
router.get('/:id', async (req, res) => {
  try {
    const session = await SessionRequest.findById(req.params.id)
      .populate('student', 'name email')
      .populate('instructor', 'name email');
    if (!session) return res.status(404).json({ message: 'Session request not found.' });
    const canView =
      req.user.role === 'Administrator' ||
      session.student._id.toString() === req.user._id.toString() ||
      session.instructor._id.toString() === req.user._id.toString();
    if (!canView) return res.status(403).json({ message: 'Insufficient permissions.' });
    res.json({ session });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch session.' });
  }
});

// POST /api/sessions — student requests session
router.post(
  '/',
  [
    body('instructorId').isMongoId(),
    body('preferredSlot').isISO8601(),
    body('message').optional().trim(),
  ],
  requireRole(['Student']),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const instructor = await User.findOne({ _id: req.body.instructorId, role: 'Faculty' });
      if (!instructor) return res.status(400).json({ message: 'Invalid instructor.' });
      const session = await SessionRequest.create({
        student: req.user._id,
        instructor: req.body.instructorId,
        preferredSlot: new Date(req.body.preferredSlot),
        message: req.body.message || '',
      });
      const populated = await SessionRequest.findById(session._id)
        .populate('student', 'name email')
        .populate('instructor', 'name email');
      res.status(201).json({ session: populated });
    } catch (err) {
      res.status(500).json({ message: err.message || 'Failed to create session request.' });
    }
  }
);

// PATCH /api/sessions/:id — faculty: approve/decline; optional actualSlot, facultyNote
router.patch(
  '/:id',
  requireFaculty,
  [
    body('status').optional().isIn(['Pending', 'Approved', 'Started', 'Declined', 'Completed']),
    body('facultyNote').optional().trim(),
    body('actualSlot').optional().isISO8601(),
  ],
  async (req, res) => {
    try {
      const session = await SessionRequest.findById(req.params.id);
      if (!session) return res.status(404).json({ message: 'Session request not found.' });
      if (session.instructor.toString() !== req.user._id.toString() && req.user.role !== 'Administrator') {
        return res.status(403).json({ message: 'Can only manage your own session requests.' });
      }
      if (req.body.status) session.status = req.body.status;
      if (req.body.facultyNote !== undefined) session.facultyNote = req.body.facultyNote;
      if (req.body.actualSlot !== undefined) session.actualSlot = req.body.actualSlot;
      await session.save();
      const populated = await SessionRequest.findById(session._id)
        .populate('student', 'name email')
        .populate('instructor', 'name email');
      res.json({ session: populated });
    } catch (err) {
      res.status(500).json({ message: err.message || 'Update failed.' });
    }
  }
);

module.exports = router;
