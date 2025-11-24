const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  vendorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
    required: true
  },

  registrationNumber: {
    type: String,
    required: true,
    trim: true,
  },

  model: {
    type: String,
    trim: true
  },

  brand: {
    type: String,
    trim: true
  },

  fuelType: {
    type: String,
    enum: ['petrol', 'diesel', 'electric', 'cng', 'hybrid'],
    default: 'diesel'
  },

  seatingCapacity: {
    type: Number, 
    default: 4
  },

  assignedDriverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    default: null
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

vehicleSchema.index({ vendorId: 1 });
vehicleSchema.index({ registrationNumber: 1 }, { unique: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);
