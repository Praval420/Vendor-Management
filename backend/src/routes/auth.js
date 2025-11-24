// backend/src/routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../models/user');
const TokenLog = require('../models/tokenLog');
const { signAccess, signRefresh, verifyRefresh } = require('../utils/jwt');
const logger = require('../logger');

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);

// --- helper to record token events
async function logTokenEvent({ userId, tokenType, event, tokenId, req }) {
  try {
    await TokenLog.create({
      userId,
      tokenType,
      event,
      tokenId: tokenId || '',
      ipAddress: req?.ip || (req?.headers['x-forwarded-for'] || '').split(',')[0] || '',
      userAgent: req?.headers['user-agent'] || ''
    });
  } catch (e) {
    logger.error('TokenLog write failed', { message: e.message });
  }
}

// POST /api/v1/auth/register  (optional — remove if you prefer manual user creation)
router.post('/register', async (req, res, next) => {
  try {
    const { email, password, name, role, vendorId } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email & password required' });

    // check duplicate explicitly (optional)
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ error: 'email already exists' });

    const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({
      email: email.toLowerCase(),
      passwordHash: hash,
      name: name || '',
      role: role || 'user',
      vendorId: vendorId || null
    });

    logger.info('User registered', { userId: String(user._id) });
    return res.status(201).json({ ok: true, userId: user._id });
  } catch (err) {
  // log full error (stack + message)
  logger.error('Register failed', { message: err?.message, stack: err?.stack });

  // In development, return the real error + stack to the client to debug quickly.
  if (process.env.NODE_ENV === 'development') {
    return res.status(500).json({ error: 'failed', detail: err.message, stack: err.stack });
  }

  // In production keep generic response
  return res.status(500).json({ error: 'failed', detail: 'internal error' });
}
});

// POST /api/v1/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email & password required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      await logTokenEvent({ userId: null, tokenType: 'access', event: 'failed', tokenId: '', req });
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (user.disabled) return res.status(403).json({ error: 'Account disabled' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      await logTokenEvent({ userId: user._id, tokenType: 'access', event: 'failed', tokenId: '', req });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const payload = { sub: String(user._id), role: user.role, vendorId: user.vendorId ? String(user.vendorId) : null };
    const access = signAccess(payload);
    const refresh = signRefresh(payload);

    // log token events
    await logTokenEvent({ userId: user._id, tokenType: 'access', event: 'issued', tokenId: '', req });
    await logTokenEvent({ userId: user._id, tokenType: 'refresh', event: 'issued', tokenId: '', req });

    // send tokens — for prototype send both in JSON; for cookie-based, set httpOnly cookie for refresh
    res.json({ accessToken: access, refreshToken: refresh, user: { _id: user._id, email: user.email, role: user.role, vendorId: user.vendorId } });
  } catch (err) {
    logger.error('Login failed', { message: err.message });
    return res.status(500).json({ error: 'failed' });
  }
});

// POST /api/v1/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });

    let payload;
    try {
      payload = verifyRefresh(refreshToken);
    } catch (e) {
      await logTokenEvent({ userId: null, tokenType: 'refresh', event: 'failed', tokenId: '', req });
      return res.status(401).json({ error: 'invalid refresh token' });
    }

    // optionally you can validate user still exists and not disabled
    const user = await User.findById(payload.sub);
    if (!user || user.disabled) {
      await logTokenEvent({ userId: payload.sub, tokenType: 'refresh', event: 'failed', tokenId: '', req });
      return res.status(401).json({ error: 'invalid token' });
    }

    // issue new tokens
    const newPayload = { sub: String(user._id), role: user.role, vendorId: user.vendorId ? String(user.vendorId) : null };
    const newAccess = signAccess(newPayload);
    const newRefresh = signRefresh(newPayload);

    await logTokenEvent({ userId: user._id, tokenType: 'access', event: 'refreshed', tokenId: '', req });
    await logTokenEvent({ userId: user._id, tokenType: 'refresh', event: 'refreshed', tokenId: '', req });

    return res.json({ accessToken: newAccess, refreshToken: newRefresh });
  } catch (err) {
    logger.error('Refresh failed', { message: err.message });
    return res.status(500).json({ error: 'failed' });
  }
});

// POST /api/v1/auth/logout
// client should drop tokens; we log the revoke event
router.post('/logout', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    let payload = null;
    try { if (refreshToken) payload = verifyRefresh(refreshToken); } catch (e) {}
    await logTokenEvent({ userId: payload ? payload.sub : null, tokenType: 'refresh', event: 'revoked', tokenId: '', req });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: 'failed' });
  }
});

// GET /api/v1/auth/me
router.get('/me', async (req, res) => {
  try {
    // If middleware set req.user, return it else attempt optional header jwt
    const authHeader = req.headers.authorization;
    if (req.user) return res.json(req.user);

    if (!authHeader) return res.status(401).json({ error: 'unauthenticated' });
    const token = authHeader.split(' ')[1];
    const { verifyAccess } = require('../utils/jwt');
    try {
      const payload = verifyAccess(token);
      return res.json({ sub: payload.sub, role: payload.role, vendorId: payload.vendorId });
    } catch (e) {
      return res.status(401).json({ error: 'invalid token' });
    }
  } catch (err) {
    return res.status(500).json({ error: 'failed' });
  }
});

module.exports = router;
