// backend/src/middleware/requireRole.js
module.exports = function requireRole(allowedRoles = []) {
  if (!Array.isArray(allowedRoles)) allowedRoles = [allowedRoles];
  return function (req, res, next) {
    const role = req.user?.role;
    if (!role) return res.status(401).json({ error: 'unauthenticated' });
    if (allowedRoles.length && !allowedRoles.includes(role)) {
      return res.status(403).json({ error: 'forbidden' });
    }
    next();
  };
};
