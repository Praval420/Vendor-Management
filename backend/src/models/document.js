const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  ownerType: {
    type: String,
    enum: ['driver', 'vehicle', 'vendor', 'user'], // extend if needed
    required: true
  },

  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },

  // file path on disk, never public — always served through backend after auth
  path: {
    type: String,
    required: true
  },

  originalName: {
    type: String
  },

  mimeType: {
    type: String
  },

  sizeBytes: {
    type: Number,
    default: 0
  },

  // common doc types: driving_license, rc, insurance, identity, photo, other
  type: {
    type: String,
    required: true,
    index: true
  },

  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'expired'],
    default: 'pending',
    index: true
  },

  expiryDate: {
    type: Date,
    default: null,
    index: true
  },

  uploadedAt: {
    type: Date,
    default: Date.now
  },

  verifiedAt: {
    type: Date,
    default: null
  },

  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  note: {
    type: String,
    default: ''
  },

  // lightweight audit meta
  ipAddress: String,
  userAgent: String
}, {
  timestamps: false
});

documentSchema.index({ ownerType: 1, ownerId: 1 });
documentSchema.index({ status: 1, expiryDate: 1 });

module.exports = mongoose.model('Document', documentSchema);
