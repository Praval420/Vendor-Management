const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const Driver = require('../models/driver');
const Vehicle = require('../models/vehicle');
const Document = require('../models/document');
const Vendor = require('../models/vendor');

const logger = require('../logger');

// GET: /api/v1/dashboard/vendor/:vendorId/overview
router.get('/vendor/:vendorId/overview', async (req, res) => {
  try {
    const vendorId = req.params.vendorId;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(vendorId)) {
      return res.status(400).json({ error: 'Invalid vendorId' });
    }

    // --------------- 1. LOAD ALL CHILD VENDORS ---------------
    const vendors = await Vendor.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(vendorId) }
      },
      {
        $graphLookup: {
          from: "vendors",
          startWith: "$_id",
          connectFromField: "_id",
          connectToField: "parentVendorId",
          as: "children"
        }
      }
    ]);

    if (!vendors.length) {
      return res.status(404).json({ error: "Vendor not found" });
    }

    const allVendors = [
      vendors[0]._id,
      ...vendors[0].children.map(v => v._id)
    ];

    // --------------- 2. COUNTS FOR DRIVERS & VEHICLES ---------------
    const totalDrivers = await Driver.countDocuments({
      vendorId: { $in: allVendors }
    });

    const totalVehicles = await Vehicle.countDocuments({
      vendorId: { $in: allVendors }
    });

    // --------------- 3. DOCUMENTS PENDING VERIFICATION ---------------
    const pendingDocuments = await Document.countDocuments({
      ownerType: { $in: ["driver", "vehicle"] },
      status: "pending",
      ownerId: { $exists: true }
    });

    // --------------- 4. EXPIRING DOCUMENTS (next 30 days) ---------------
    const DAYS = 30;
    const threshold = new Date(Date.now() + DAYS * 24 * 60 * 60 * 1000);

    const expiringDocs = await Document.countDocuments({
      expiryDate: { $lte: threshold, $gte: new Date() }
    });

    // --------------- 5. ACTIVE/INACTIVE DRIVERS & VEHICLES ---------------
    const activeDrivers = await Driver.countDocuments({
      vendorId: { $in: allVendors },
      status: "active"
    });

    const inactiveDrivers = await Driver.countDocuments({
      vendorId: { $in: allVendors },
      status: "inactive"
    });

    const activeVehicles = await Vehicle.countDocuments({
      vendorId: { $in: allVendors },
      status: "active"
    });

    const inactiveVehicles = await Vehicle.countDocuments({
      vendorId: { $in: allVendors },
      status: "inactive"
    });

    // --------------- 6. BUILD RESPONSE ---------------
    const overview = {
      vendorId,
      totalDrivers,
      totalVehicles,
      pendingDocuments,
      expiringDocs,
      activeDrivers,
      inactiveDrivers,
      activeVehicles,
      inactiveVehicles
    };

    logger.info("Dashboard Overview Fetched", {
      vendorId,
      overview
    });

    res.json(overview);

  } catch (err) {
    logger.error("Dashboard overview error", { message: err.message });
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
