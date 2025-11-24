// backend/src/middleware/auth.js
const { verifyAccess } = require('../utils/jwt');
const User = require('../models/user');
const logger = require('../logger');

module.exports = async function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'unauthenticated' });

  const token = auth.split(' ')[1];
  try {
    const payload = verifyAccess(token);
    // optional: fetch user to ensure still active
    const user = await User.findById(payload.sub).select('-passwordHash').lean();
    if (!user || user.disabled) return res.status(401).json({ error: 'unauthenticated' });

    // attach user info to request (flatten)
    req.user = {
      _id: user._id,
      email: user.email,
      role: user.role,
      vendorId: user.vendorId ? String(user.vendorId) : null
    };
    next();
  } catch (err) {
    logger.error('auth middleware rejected token', { message: err.message });
    return res.status(401).json({ error: 'invalid token' });
  }
};
