// backend/src/models/auditLog.js
const mongoose = require('mongoose');

const AuditSchema = new mongoose.Schema({
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false }, // who did action (may be null if system)
  actorName: { type: String, default: null },
  action: { type: String, required: true }, // e.g. "vendor:create", "vendor:impersonate", "document:verify"
  targetType: { type: String }, // 'vendor'|'vehicle'|'driver'|'document'
  targetId: { type: mongoose.Schema.Types.ObjectId, required: false },
  details: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AuditLog', AuditSchema);
