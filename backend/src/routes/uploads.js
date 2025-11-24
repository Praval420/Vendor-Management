const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const Document = require('../models/document');
const logger = require('../logger');

router.post('/', upload.single('file'), async (req, res) => {
  try {
    const { ownerType, ownerId, expiryDate } = req.body;
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file' });

    const doc = await Document.create({
      ownerType, ownerId,
      path: file.path,
      originalName: file.originalname,
      mimeType: file.mimetype,
      uploadedAt: new Date(),
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      status: 'pending'
    });

    logger.info('Document uploaded', { ownerType, ownerId, docId: String(doc._id), path: file.path });
    res.json({ docId: doc._id });
  } catch (err) {
    logger.error('Upload failed', { message: err.message });
    res.status(500).json({ error: 'Upload failed' });
  }
});

router.get('/:id/stream', async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.sendFile(doc.path, { root: '/' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to stream' });
  }
});

module.exports = router;
