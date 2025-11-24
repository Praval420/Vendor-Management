// backend/scripts/seed.js
const mongoose = require('mongoose');
require('dotenv').config({ path: '../../.env' });
const Vendor = require('../src/models/vendor');
const User = require('../src/models/user');
const bcrypt = require('bcrypt');

async function run(){
  await mongoose.connect(process.env.MONGO_URI);
  console.log('connected');

  const superV = await Vendor.create({ name: 'SuperFleet', level: 'super' });
  const regional = await Vendor.create({ name: 'North Region', level: 'regional', parentVendorId: superV._id });
  const city = await Vendor.create({ name: 'City Central', level: 'city', parentVendorId: regional._id });
  const local = await Vendor.create({ name: 'LocalTown', level: 'local', parentVendorId: city._id });

  const hash = bcrypt.hashSync('Admin123!', 12);

  await User.create({ email: 'admin@super.com', passwordHash: hash, name: 'Super Admin', role: 'supervendor', vendorId: superV._id });
  await User.create({ email: 'admin@local.com', passwordHash: hash, name: 'Local Admin', role: 'vendor-admin', vendorId: local._id });

  console.log('seed done');
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
