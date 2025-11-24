// backend/src/routes/documents.js
const express = require('express');
const router = express.Router();
const Document = require('../models/document');
const auth = require('../middleware/auth');
const requirePermission = require('../middleware/permission');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

// GET document metadata: /api/v1/documents/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' });
    const doc = await Document.findById(id).lean();
    if (!doc) return res.status(404).json({ error: 'not found' });
    return res.json(doc);
  } catch (err) { console.error(err); return res.status(500).json({ error: 'failed' }); }
});

// POST verify document: /api/v1/documents/:id/verify
// body: { action: "approve"|"reject", comment: "..." }
router.post('/:id/verify', auth, requirePermission('documents:verify'), async (req, res) => {
  try {
    const id = req.params.id;
    const { action, comment } = req.body;
    if (!['approve', 'reject'].includes(action)) return res.status(400).json({ error: 'invalid action' });

    const doc = await Document.findById(id);
    if (!doc) return res.status(404).json({ error: 'not found' });

    doc.status = action === 'approve' ? 'valid' : 'rejected';
    doc.metadata = doc.metadata || {};
    doc.metadata.verifiedBy = req.user ? String(req.user._id) : null;
    doc.metadata.verifiedAt = new Date();
    if (comment) doc.metadata.verifyComment = comment;
    await doc.save();

    // Optional: if rejected -> block owner vehicle/driver
    // (apply business logic here)

    return res.json({ ok: true, status: doc.status });
  } catch (err) { console.error(err); return res.status(500).json({ error: 'failed' }); }
});

// Serve file content (download/preview) securely
// GET /api/v1/documents/:id/file
router.get('/:id/file', auth, async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' });
    const doc = await Document.findById(id).lean();
    if (!doc) return res.status(404).json({ error: 'not found' });

    const filePath = doc.filePath;
    // guard: ensure path exists
    if (!filePath || !fs.existsSync(filePath)) return res.status(404).json({ error: 'file not found' });

    // set content-type by extension, fallback octet-stream
    const ext = path.extname(filePath).toLowerCase();
    const map = { '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' };
    const contentType = map[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    // set inline disposition for preview
    res.setHeader('Content-Disposition', 'inline; filename="' + doc.fileName + '"');
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  } catch (err) { console.error(err); return res.status(500).json({ error: 'failed' }); }
});

module.exports = router;
