const { createClient } = require('redis');
const logger = require('./logger');

const redisClient = createClient({
  url: process.env.REDIS_URL,
  RESP: 2,
});

redisClient.on('connect', () => {
  logger.info('Redis connecting...');
});

redisClient.on('ready', () => {
  logger.info('Redis connected successfully');
});

redisClient.on('error', (error) => {
  logger.error(`Redis error: ${error.message}`);
});

redisClient.on('reconnecting', () => {
  logger.warn('Redis reconnecting...');
});

const connectRedis = async () => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
};

module.exports = {
  redisClient,
  connectRedis,
};
