const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const { redisClient } = require('../config/redis');
const logger = require('../config/logger');

const {
  generateAccessToken,
  generateRefreshToken,
  generateSecretKey,
  generateSessionId,
  hashToken,
} = require('../utils/token');

class AuthService {
  static async register(userData) {
    const { name, email, password, phone } = userData;

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      throw new Error('Email already registered');
    }

    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 12);

    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
    });

    logger.info(`New user registered: ${user._id}`);

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    };
  }

  static async login(email, password) {
    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select('+password');

    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const sessionId = generateSessionId();

    const accessToken = generateAccessToken(user._id.toString(), sessionId);

    const refreshToken = generateRefreshToken(user._id.toString(), sessionId);

    const secretKey = generateSecretKey();

    const sessionKey = `session:${user._id}:${sessionId}`;

    const accessKey = `access:${sessionId}`;

    await redisClient.set(
      sessionKey,
      JSON.stringify({
        userId: user._id.toString(),
        sessionId,
        refreshTokenHash: hashToken(refreshToken),
        secretKey,
      }),
      {
        EX: 604800,
      },
    );

    await redisClient.set(accessKey, accessToken, {
      EX: 900,
    });

    logger.info(`User logged in: ${user._id}`);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },

      accessToken,
      refreshToken,
      secretKey,
    };
  }
}

module.exports = AuthService;
