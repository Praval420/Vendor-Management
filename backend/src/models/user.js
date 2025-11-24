// backend/src/models/user.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, lowercase: true, trim: true, required: true, unique: true },
  passwordHash: { type: String, required: true }, // bcrypt hash
  name: { type: String, default: '' },
  role: { type: String, enum: ['superadmin','vendor-admin','reviewer','user'], default: 'user' },
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  disabled: { type: Boolean, default: false }
});

userSchema.pre('save', function(next){
  this.updatedAt = new Date();
});

module.exports = mongoose.model('User', userSchema);
