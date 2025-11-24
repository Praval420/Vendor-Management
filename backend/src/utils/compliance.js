// backend/src/utils/compliance.js
const Document = require('../models/document');
const Vehicle = require('../models/vehicle');

async function processDocumentStatus(docId) {
  const doc = await Document.findById(docId);
  if (!doc) return;
  // if expired or rejected -> block vehicle/driver
  if (doc.status === 'expired' || doc.status === 'rejected') {
    if (doc.ownerType === 'vehicle') {
      await Vehicle.findByIdAndUpdate(doc.ownerId, { status: 'blocked' });
    }
    // optionally for driver suspend
  }
}

module.exports = { processDocumentStatus };
