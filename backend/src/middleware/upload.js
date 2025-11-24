// backend/src/middleware/upload.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mkdirp = require('mkdirp');

const UPLOAD_ROOT = process.env.UPLOAD_ROOT || path.join(__dirname, '../../uploads');

function storageForVendor(vendorId, ownerType, ownerId) {
  const dir = path.join(UPLOAD_ROOT, String(vendorId), ownerType, String(ownerId));
  mkdirp.sync(dir);
  return multer.diskStorage({
    destination: function(req, file, cb){
      cb(null, dir);
    },
    filename: function(req, file, cb){
      const name = Date.now() + '-' + file.originalname.replace(/\s+/g,'_');
      cb(null, name);
    }
  });
}

// middleware factory: expects vendorId and ownerId in request (or set by route)
function uploader(ownerTypeField = 'owner') {
  return function(req, res, next){
    const vendorId = req.body.vendorId || req.params.vendorId || req.user?.vendorId;
    const ownerId = req.params.id || req.body.ownerId || req.body.vehicleId || req.body.driverId;
    if (!vendorId || !ownerId) return res.status(400).json({ error: 'vendorId and ownerId required' });

    const storage = storageForVendor(vendorId, ownerTypeField, ownerId);
    const upload = multer({ storage }).single('file');
    upload(req, res, err => {
      if (err) return next(err);
      next();
    });
  };
}

module.exports = { uploader };
