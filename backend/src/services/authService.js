const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const AuthRefreshToken = require('../models/authRefreshToken');
const { hashValue, compareHash } = require('../utils/hash');
const logger = require('../logger');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || '15m';
const REFRESH_EXPIRES_DAYS = parseInt(process.env.REFRESH_TOKEN_EXPIRES_DAYS || '30', 10);

function signAccessToken(user) {
  return jwt.sign({ sub: user._id, role: user.role }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
}

async function issueRefreshToken(user, ip, userAgent, deviceInfo) {
  const refreshToken = crypto.randomBytes(64).toString('hex');
  const tokenHash = await hashValue(refreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_EXPIRES_DAYS * 24*60*60*1000);

  const tokenDoc = await AuthRefreshToken.create({
    userId: user._id,
    tokenHash,
    issuedAt: new Date(),
    expiresAt,
    ipAddress: ip,
    userAgent,
    deviceInfo,
  });

  logger.info('Refresh token issued', {
    userId: String(user._id),
    tokenId: String(tokenDoc._id),
    ipAddress: ip,
    userAgent
  });

  return { refreshToken, tokenId: tokenDoc._id, expiresAt };
}

async function rotateRefreshToken(oldTokenDoc, ip, userAgent) {
  // mark old revoked and insert new one, link replacedBy
  const user = await User.findById(oldTokenDoc.userId);
  if (!user) throw new Error('User not found');

  // create new token
  const { refreshToken, tokenId, expiresAt } = await issueRefreshToken(user, ip, userAgent);
  // revoke old
  oldTokenDoc.revokedAt = new Date();
  oldTokenDoc.replacedBy = tokenId;
  await oldTokenDoc.save();

  logger.warn('Refresh token rotated', {
    userId: String(user._id),
    oldTokenId: String(oldTokenDoc._id),
    newTokenId: String(tokenId)
  });

  return { refreshToken, tokenId, expiresAt };
}

async function login(email, password, ip, userAgent, deviceInfo) {
  const user = await User.findOne({ email });
  if (!user) throw new Error('Invalid credentials');

  const valid = await compareHash(password, user.passwordHash);
  if (!valid) throw new Error('Invalid credentials');

  const accessToken = signAccessToken(user);
  const refresh = await issueRefreshToken(user, ip, userAgent, deviceInfo);
  return { accessToken, refreshToken: refresh.refreshToken, refreshExpiresAt: refresh.expiresAt };
}

async function revokeTokenById(tokenId, revokerId = null, reason = 'manual_revoke') {
  const token = await AuthRefreshToken.findById(tokenId);
  if (!token) return null;
  token.revokedAt = new Date();
  await token.save();
  logger.warn('Refresh token revoked', { userId: String(token.userId), tokenId: String(token._id), revokedBy: revokerId, reason });
  return token;
}

module.exports = { login, signAccessToken, issueRefreshToken, rotateRefreshToken, revokeTokenById };
