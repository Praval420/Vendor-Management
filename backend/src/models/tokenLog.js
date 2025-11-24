// backend/src/models/tokenLog.js
const mongoose = require('mongoose');

const tokenLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  tokenType: { type: String, enum: ['access','refresh'], required: true },
  event: { type: String, enum: ['issued','refreshed','revoked','failed'], required: true },
  tokenId: { type: String, default: '' }, // optional short id / jti if you use it
  ipAddress: { type: String },
  userAgent: { type: String },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: false });

module.exports = mongoose.model('TokenLog', tokenLogSchema);
