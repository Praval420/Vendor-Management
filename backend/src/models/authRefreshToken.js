const mongoose = require('mongoose');

const authRefreshTokenSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tokenHash: { type: String, required: true },
  issuedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  revokedAt: { type: Date, default: null },
  replacedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AuthRefreshToken', default: null },
  ipAddress: { type: String },
  userAgent: { type: String },
  deviceInfo: { type: String },
  note: { type: String }
});

authRefreshTokenSchema.index({ userId: 1 });

module.exports = mongoose.model('AuthRefreshToken', authRefreshTokenSchema);
