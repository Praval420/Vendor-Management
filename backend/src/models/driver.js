const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  vendorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
    required: true
  },

  name: {
    type: String,
    required: true,
    trim: true
  },

  phone: {
    type: String,
    required: true,
    trim: true,
    // unique: true
  },

  email: {
    type: String,
    trim: true
  },

  assignedVehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    default: null
  },

  licenseNumber: {
    type: String,
    trim: true
  },

  address: {
    type: String,
    trim: true
  },

  status: {
    type: String,
    enum: ['active', 'inactive', 'blocked'],
    default: 'active'
  },

  metadata: {
    type: Object,
    default: {}
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

driverSchema.index({ vendorId: 1 });
driverSchema.index({ phone: 1 }, { unique: true });

module.exports = mongoose.model('Driver', driverSchema);
