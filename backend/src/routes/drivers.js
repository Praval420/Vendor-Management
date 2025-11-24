// backend/src/routes/drivers.js
const express = require('express');
const router = express.Router();
const Driver = require('../models/driver');
const Vehicle = require('../models/vehicle');
const Document = require('../models/document');
const auth = require('../middleware/auth');
const requirePermission = require('../middleware/permission');
const mongoose = require('mongoose');

// GET drivers for vendor: /api/v1/vendors/:vendorId/drivers
router.get('/vendors/:vendorId/drivers', auth, async (req, res) => {
  try {
    const vendorId = req.params.vendorId;
    if (!mongoose.Types.ObjectId.isValid(vendorId)) return res.status(400).json({ error: 'invalid vendor id' });

    const drivers = await Driver.find({ vendorId, status: { $ne: 'deleted' } })
      .lean()
      .sort({ createdAt: -1 });

    return res.json(drivers);
  } catch (err) { console.error(err); return res.status(500).json({ error: 'failed' }); }
});

// GET driver detail: /api/v1/drivers/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' });

    const d = await Driver.findById(id)
      .populate({ path: 'assignedVehicleId', select: 'registrationNumber model status' })
      .lean();
    if (!d) return res.status(404).json({ error: 'driver not found' });

    const docs = await Document.find({ ownerType: 'driver', ownerId: d._id }).lean();
    d.documents = docs;
    return res.json(d);
  } catch (err) { console.error(err); return res.status(500).json({ error: 'failed' }); }
});

module.exports = router;
