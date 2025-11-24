// backend/src/utils/jwt.js
const jwt = require('jsonwebtoken');
const { randomBytes } = require('crypto');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || '15m';
const REFRESH_EXPIRES = (process.env.REFRESH_TOKEN_EXPIRES_DAYS ? `${process.env.REFRESH_TOKEN_EXPIRES_DAYS}d` : (process.env.JWT_REFRESH_EXPIRES || '30d'));

if (!ACCESS_SECRET) {
  console.warn('JWT_ACCESS_SECRET not set in .env');
}

function signAccess(payload) {
  // include a small jti
  const jti = randomBytes(8).toString('hex');
  return jwt.sign({ ...payload, jti }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
}

function verifyAccess(token) {
  try {
    return jwt.verify(token, ACCESS_SECRET);
  } catch (e) {
    throw e;
  }
}

function signRefresh(payload) {
  // refresh tokens should be long lived and stored client-side (cookie or localStorage)
  const jti = randomBytes(12).toString('hex');
  // store same secret as access for simplicity; you can use a different secret if you want
  return jwt.sign({ ...payload, jti }, ACCESS_SECRET, { expiresIn: REFRESH_EXPIRES });
}

function verifyRefresh(token) {
  try {
    return jwt.verify(token, ACCESS_SECRET);
  } catch (e) {
    throw e;
  }
}

module.exports = { signAccess, verifyAccess, signRefresh, verifyRefresh };
