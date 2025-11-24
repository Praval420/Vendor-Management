// backend/src/routes/vehicles.js
const express = require('express');
const router = express.Router();
const Vehicle = require('../models/vehicle');
const Driver = require('../models/driver');
const Document = require('../models/document');
const auth = require('../middleware/auth');
const requirePermission = require('../middleware/permission');
const mongoose = require('mongoose');

// GET vehicles for vendor: /api/v1/vendors/:vendorId/vehicles
router.get('/vendors/:vendorId/vehicles', auth, async (req, res) => {
  try {
    const vendorId = req.params.vendorId;
    if (!mongoose.Types.ObjectId.isValid(vendorId)) return res.status(400).json({ error: 'invalid vendor id' });

    const vehicles = await Vehicle.find({ vendorId, status: { $ne: 'deleted' } })
      .lean()
      .sort({ createdAt: -1 });

    return res.json(vehicles);
  } catch (err) { console.error(err); return res.status(500).json({ error: 'failed' }); }
});

// GET vehicle detail with driver + documents: /api/v1/vehicles/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' });

    const v = await Vehicle.findById(id)
      .populate({ path: 'assignedDriverId', select: 'name phone licenseNumber status' })
      .lean();

    if (!v) return res.status(404).json({ error: 'vehicle not found' });

    const docs = await Document.find({ ownerType: 'vehicle', ownerId: v._id }).lean();
    v.documents = docs;
    return res.json(v);
  } catch (err) { console.error(err); return res.status(500).json({ error: 'failed' }); }
});

// POST assign driver already existed: /api/v1/vehicles/:id/assign-driver
// (kept earlier implementation)
// ... keep existing assign-driver route from previous code ...

module.exports = router;
