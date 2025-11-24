// backend/src/middleware/permission.js
module.exports = function requirePermission(permission) {
  return function (req, res, next) {
    const role = req.user?.role;
    if (!role) return res.status(401).json({ error: 'unauthenticated' });

    const roles = require('../acl/roles');
    const allowed = roles[role] || [];
    if (allowed.includes(permission)) return next();
    return res.status(403).json({ error: 'forbidden' });
  };
};
