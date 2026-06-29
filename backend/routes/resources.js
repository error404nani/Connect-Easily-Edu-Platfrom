const express = require('express');
const path = require('path');
const Resource = require('../models/Resource');
const auth = require('../middleware/auth');
const { requireRole, requireFaculty } = require('../middleware/rbac');
const { upload, UPLOAD_DIR } = require('../middleware/upload');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// GET /api/resources — list resources (all authenticated)
router.get('/', auth, async (req, res) => {
  try {
    const { courseRef, type } = req.query;
    const filter = {};
    if (courseRef) filter.courseRef = courseRef;
    if (type) filter.type = type;
    const resources = await Resource.find(filter)
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ resources });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch resources.' });
  }
});

// GET /api/resources/:id — single resource + optional file download/preview
router.get('/:id', auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id).populate('uploadedBy', 'name email');
    if (!resource) return res.status(404).json({ message: 'Resource not found.' });

    if (req.query.download === 'true' && resource.fileUrl) {
      const filePath = path.resolve(path.join(UPLOAD_DIR, path.basename(resource.fileUrl)));
      if (req.query.preview === 'true') {
        // For preview, send file as blob with proper content type
        res.setHeader('Content-Type', resource.mimeType || 'application/octet-stream');
        res.setHeader('Content-Disposition', `inline; filename="${resource.fileName || 'file'}"`);
        return res.sendFile(filePath);
      } else {
        // For download, trigger browser download
        return res.download(filePath, resource.fileName || 'download');
      }
    }
    res.json({ resource });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch resource.' });
  }
});

// POST /api/resources — upload (Faculty or Admin)
router.post(
  '/',
  auth,
  requireFaculty,
  upload.single('file'),
  [
    body('title').trim().notEmpty(),
    body('type').isIn(Resource.RESOURCE_TYPES),
    body('description').optional().trim(),
    body('courseRef').optional().trim(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      if (!req.file && req.body.type !== 'link') {
        return res.status(400).json({ message: 'File is required for this resource type.' });
      }
      const fileUrl = req.file ? req.file.filename : (req.body.fileUrl || '');
      const resource = await Resource.create({
        title: req.body.title,
        description: req.body.description || '',
        type: req.body.type,
        fileUrl,
        fileName: req.file ? req.file.originalname : '',
        mimeType: req.file ? req.file.mimetype : '',
        uploadedBy: req.user._id,
        courseRef: req.body.courseRef || '',
      });
      const populated = await Resource.findById(resource._id).populate('uploadedBy', 'name email');
      res.status(201).json({ resource: populated });
    } catch (err) {
      res.status(500).json({ message: err.message || 'Upload failed.' });
    }
  }
);

// DELETE /api/resources/:id — Faculty or Admin (own or any)
router.delete('/:id', auth, requireFaculty, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found.' });
    const isAdmin = req.user.role === 'Administrator';
    if (!isAdmin && resource.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Can only delete your own resources.' });
    }
    await Resource.findByIdAndDelete(req.params.id);
    res.json({ message: 'Resource deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Delete failed.' });
  }
});

module.exports = router;
