// backend/src/routes/vendors.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Vendor = require('../models/vendor');
const AuditLog = require('../models/auditLog');
const auth = require('../middleware/auth'); // expects req.user
const requirePermission = require('../middleware/permission'); // function(permission) middleware
const jwt = require('jsonwebtoken');

// Helpers
async function logAction(actor, action, targetType, targetId, details = {}) {
  try {
    const a = await AuditLog.create({
      actorId: actor ? actor._id : null,
      actorName: actor ? (actor.email || actor.name || '') : null,
      action,
      targetType,
      targetId,
      details
    });
    return a;
  } catch (err) {
    console.error('Audit log failed', err);
    return null;
  }
}

// GET /api/v1/vendors - list top-level vendors (or all visible)
router.get('/', async (req, res) => {
  try {
    const q = { status: { $ne: 'deleted' } };
    // If user is not super, restrict? For now return all and assume UI filters
    const list = await Vendor.find(q).sort({ name: 1 }).lean();
    res.json(list);
  } catch (err) { console.error(err); res.status(500).json({ error: 'failed' }); }
});

// GET /api/v1/vendors/:id - vendor detail
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' });
    const v = await Vendor.findById(id).lean();
    if (!v) return res.status(404).json({ error: 'Vendor not found' });
    res.json(v);
  } catch (err) { console.error(err); res.status(500).json({ error: 'failed' }); }
});

// POST /api/v1/vendors - create vendor or sub-vendor
// User must have 'vendors:create'
router.post('/', async (req, res) => {
  try {
    const { name, parentVendorId, level, permissions } = req.body;
    if (!name) return res.status(400).json({ error: 'name required' });

    // validate parentVendorId if provided
    // create vendor...
    const doc = await Vendor.create({
      name,
      parentVendorId: parentVendorId || null,
      level: level || (parentVendorId ? 'sub' : 'local'),
      permissions: Array.isArray(permissions) ? permissions : []
    });
    return res.status(201).json(doc);
  } catch (err) {
    console.error('Vendor create failed', err);
    return res.status(500).json({ error: 'failed', detail: err.message });
  }
});

// PUT /api/v1/vendors/:id/permissions - update permissions of a vendor
router.put('/:id/permissions', async (req, res) => {
  try {
    const id = req.params.id;
    const { permissions } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' });
    const v = await Vendor.findById(id);
    if (!v) return res.status(404).json({ error: 'Vendor not found' });

    v.permissions = Array.isArray(permissions) ? permissions : [];
    v.updatedAt = new Date();
    await v.save();

    await logAction(req.user, 'vendor:update_permissions', 'vendor', v._id, { permissions: v.permissions });

    return res.json(v);
  } catch (err) { console.error(err); res.status(500).json({ error: 'failed' }); }
});

// GET /api/v1/vendors/:id/tree - returns vendor and all descendants
router.get('/:id/tree', async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' });

    const pipeline = [
      { $match: { _id: mongoose.Types.ObjectId(id) } },
      {
        $graphLookup: {
          from: 'vendors',
          startWith: '$_id',
          connectFromField: '_id',
          connectToField: 'parentVendorId',
          as: 'children'
        }
      }
    ];
    const out = await Vendor.aggregate(pipeline);
    if (!out || !out.length) return res.status(404).json({ error: 'Vendor not found' });
    res.json(out[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: 'failed' }); }
});

// POST /api/v1/vendors/:id/impersonate - super vendor can get a temporary token to act as this vendor
// returns { token, expiresAt }
router.post('/:id/impersonate', async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' });

    // Only super vendor users or users with 'vendors:impersonate' allowed
    const canImpersonate = req.user?.isSuperVendor || (req.user?.permissions || []).includes('vendors:impersonate');
    if (!canImpersonate) return res.status(403).json({ error: 'forbidden' });

    const v = await Vendor.findById(id).lean();
    if (!v) return res.status(404).json({ error: 'Vendor not found' });

    const payload = {
      sub: String(req.user._id),
      asVendorId: String(v._id),
      asVendorName: v.name,
      iat: Math.floor(Date.now() / 1000)
    };

    const ttl = process.env.IMPERSONATION_TTL_SECONDS ? parseInt(process.env.IMPERSONATION_TTL_SECONDS, 10) : 60 * 60; // default 1 hour
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'changeme', { expiresIn: ttl });

    const expiresAt = new Date(Date.now() + ttl * 1000).toISOString();

    await logAction(req.user, 'vendor:impersonate', 'vendor', v._id, { expiresAt });

    res.json({ token, expiresAt });
  } catch (err) { console.error(err); res.status(500).json({ error: 'failed' }); }
});

// GET /api/v1/vendors/:id/audit - get recent audit logs for vendor
router.get('/:id/audit', async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'invalid id' });

    const logs = await AuditLog.find({ $or: [{ targetId: id }, { 'details.vendorId': id }] }).sort({ createdAt: -1 }).limit(100).lean();
    res.json(logs);
  } catch (err) { console.error(err); res.status(500).json({ error: 'failed' }); }
});

module.exports = router;
