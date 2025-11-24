// backend/src/jobs/documentExpiryJob.js
const cron = require('node-cron');
const Document = require('../models/document');
const Vehicle = require('../models/vehicle');
const logger = require('../logger');

function startExpiryJob() {
  // run daily at 02:00
  cron.schedule('0 2 * * *', async () => {
    try {
      const now = new Date();
      // mark expired
      const expired = await Document.updateMany({ validUntil: { $lt: now }, status: { $ne: 'expired' } }, { status: 'expired' });
      logger.info('Documents marked expired', { modifiedCount: expired.modifiedCount });

      // mark expiring within 30 days
      const soon = new Date(now.getTime() + 1000*60*60*24*30);
      const expiring = await Document.updateMany({ validUntil: { $gte: now, $lte: soon }, status: { $ne: 'expiring' } }, { status: 'expiring' });
      logger.info('Documents marked expiring', { modifiedCount: expiring.modifiedCount });

      // block vehicles with expired docs
      const expiredDocs = await Document.find({ status: 'expired', ownerType: 'vehicle' }).lean();
      const vehicleIds = [...new Set(expiredDocs.map(d => String(d.ownerId)))];
      await Vehicle.updateMany({ _id: { $in: vehicleIds } }, { status: 'blocked' });
      logger.info('Blocked vehicles with expired docs', { count: vehicleIds.length });
    } catch (err) {
      logger.error('Expiry job failed', { message: err.message });
    }
  });
}

module.exports = { startExpiryJob };
