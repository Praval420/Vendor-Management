// backend/src/models/vendor.js
const mongoose = require('mongoose');

const VendorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  parentVendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', default: null },
  level: { type: String, enum: ['super','regional','city','local','sub'], default: 'local' },
  permissions: { type: [String], default: [] }, // permissions this vendor grants to its users/subvendors
  metadata: { type: Object, default: {} },
  status: { type: String, enum: ['active','inactive','deleted'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

VendorSchema.index({ parentVendorId: 1 });

module.exports = mongoose.model('Vendor', VendorSchema);
