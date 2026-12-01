const Redis = require('ioredis');

let redisClient = null;
let redisAvailable = false;

/**
 * Initialize Redis connection
 */
function initRedis() {
  if (redisClient) return redisClient;

  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

  try {
    redisClient = new Redis(redisUrl, {
      retryStrategy: () => null, // Don't retry to avoid spam
      maxRetriesPerRequest: 1,
      lazyConnect: true,
      enableOfflineQueue: false,
      showFriendlyErrorStack: false,
    });

    redisClient.on('connect', () => {
      console.log('✅ Redis connected');
      redisAvailable = true;
    });

    redisClient.on('error', (err) => {
      // Only log once, not spam
      if (redisAvailable) {
        console.error('❌ Redis connection lost:', err.message);
        redisAvailable = false;
      }
    });

    redisClient.on('close', () => {
      redisAvailable = false;
    });

    // Attempt connection
    redisClient.connect().catch((err) => {
      console.warn('⚠️  Redis not available, running without cache. Token refresh will use in-memory fallback.');
      redisAvailable = false;
      // Don't keep trying to reconnect
      if (redisClient) {
        redisClient.disconnect(false);
      }
    });

    return redisClient;
  } catch (error) {
    console.warn('⚠️  Redis initialization failed, running without cache:', error.message);
    redisAvailable = false;
    return null;
  }
}

/**
 * Get Redis client instance
 */
function getRedis() {
  return redisAvailable ? redisClient : null;
}

/**
 * Blacklist a refresh token (for logout/rotation)
 */
async function blacklistToken(tokenId, expirySeconds = 604800) {
  const redis = getRedis();
  if (!redis) return false; // Silently fail if Redis unavailable

  try {
    await redis.setex(`blacklist:${tokenId}`, expirySeconds, '1');
    return true;
  } catch (error) {
    console.error('Redis blacklist error:', error.message);
    return false;
  }
}

/**
 * Check if token is blacklisted
 */
async function isTokenBlacklisted(tokenId) {
  const redis = getRedis();
  if (!redis) return false; // If Redis unavailable, assume not blacklisted

  try {
    const result = await redis.get(`blacklist:${tokenId}`);
    return result === '1';
  } catch (error) {
    console.error('Redis check error:', error.message);
    return false;
  }
}

/**
 * Store refresh token family for reuse detection
 */
async function storeTokenFamily(userId, familyId, expirySeconds = 604800) {
  const redis = getRedis();
  if (!redis) return false;

  try {
    await redis.setex(`token-family:${userId}:${familyId}`, expirySeconds, '1');
    return true;
  } catch (error) {
    console.error('Redis store family error:', error.message);
    return false;
  }
}

/**
 * Check if token family exists (for reuse detection).
 * Returns true when Redis is unavailable so the refresh endpoint stays
 * functional without Redis — reuse detection is simply skipped.
 */
async function checkTokenFamily(userId, familyId) {
  const redis = getRedis();
  if (!redis) return true; // Redis down → assume valid, skip reuse detection

  try {
    const result = await redis.get(`token-family:${userId}:${familyId}`);
    return result === '1';
  } catch (error) {
    console.error('Redis check family error:', error.message);
    return true; // On Redis error also assume valid
  }
}

/**
 * Invalidate all tokens for a user (e.g., on password change)
 */
async function invalidateUserTokens(userId) {
  const redis = getRedis();
  if (!redis) return false;

  try {
    const pattern = `token-family:${userId}:*`;
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
    return true;
  } catch (error) {
    console.error('Redis invalidate user tokens error:', error.message);
    return false;
  }
}

/**
 * Close Redis connection
 */
async function closeRedis() {
  if (redisClient) {
    try {
      await redisClient.quit();
    } catch (err) {
      // Ignore errors on close
    }
    redisClient = null;
    redisAvailable = false;
  }
}

module.exports = {
  initRedis,
  getRedis,
  blacklistToken,
  isTokenBlacklisted,
  storeTokenFamily,
  checkTokenFamily,
  invalidateUserTokens,
  closeRedis,
};
