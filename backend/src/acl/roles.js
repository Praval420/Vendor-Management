// backend/src/acl/roles.js
// Role => allowed actions (simple list)
module.exports = {
  'supervendor': [
    'vendors:read','vendors:write','vendors:override',
    'vehicles:read','vehicles:write','vehicles:block',
    'drivers:read','drivers:write','documents:verify','dashboard:view'
  ],
  'vendor-admin': [
    'vehicles:read','vehicles:write',
    'drivers:read','drivers:write',
    'documents:upload','dashboard:view'
  ],
  'operator': [
    'vehicles:read','drivers:read','documents:upload'
  ],
  'auditor': [
    'vendors:read','vehicles:read','drivers:read','documents:read','dashboard:view'
  ]
};
