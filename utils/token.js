const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const generateAccessToken = (userId, sessionId) => {
  return jwt.sign(
    {
      userId,
      sessionId,
      type: 'access',
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m',
    },
  );
};

const generateRefreshToken = (userId, sessionId) => {
  return jwt.sign(
    {
      userId,
      sessionId,
      type: 'refresh',
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d',
    },
  );
};

const generateSecretKey = () => {
  return crypto.randomBytes(32).toString('hex');
};

const generateSessionId = () => {
  return crypto.randomUUID();
};

const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateSecretKey,
  generateSessionId,
  hashToken,
};
