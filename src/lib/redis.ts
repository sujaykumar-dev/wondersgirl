import Redis from 'ioredis';

declare global {
  // eslint-disable-next-line no-var
  var _redisClient: Redis | undefined;
  // eslint-disable-next-line no-var
  var _memoryCache: Map<string, { value: string; expiresAt: number }> | undefined;
}

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

// In-memory fallback cache
const memoryCache = globalThis._memoryCache ?? new Map<string, { value: string; expiresAt: number }>();
if (process.env.NODE_ENV !== 'production') {
  globalThis._memoryCache = memoryCache;
}

let isRedisConnected = false;

function createRedisClient(): Redis {
  const client = new Redis(REDIS_URL, {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    retryStrategy(times) {
      if (times > 3) {
        return null; // Stop retrying and fallback to in-memory cache
      }
      return Math.min(times * 100, 1000);
    },
    reconnectOnError() {
      return false;
    },
  });

  client.on('connect', () => {
    isRedisConnected = true;
    console.log('[Redis] Connected to Redis instance successfully.');
  });

  client.on('error', (err) => {
    isRedisConnected = false;
    // Suppress spam in dev when Redis server is offline
    if (process.env.NODE_ENV === 'development') {
      // Quiet warning
    } else {
      console.warn('[Redis] Connection error, using memory fallback:', err.message);
    }
  });

  return client;
}

export const redis = globalThis._redisClient ?? createRedisClient();
if (process.env.NODE_ENV !== 'production') {
  globalThis._redisClient = redis;
}

// Attempt connection in background
redis.connect().catch(() => {
  isRedisConnected = false;
});

/**
 * Resilient Cache Get
 */
export async function getCache<T>(key: string): Promise<T | null> {
  if (isRedisConnected) {
    try {
      const data = await redis.get(key);
      if (data) return JSON.parse(data) as T;
    } catch {
      // fallback to memory
    }
  }

  // Memory fallback
  const cached = memoryCache.get(key);
  if (cached) {
    if (cached.expiresAt > Date.now()) {
      return JSON.parse(cached.value) as T;
    }
    memoryCache.delete(key);
  }

  return null;
}

/**
 * Resilient Cache Set
 */
export async function setCache<T>(key: string, value: T, ttlSeconds = 3600): Promise<void> {
  const serialized = JSON.stringify(value);

  if (isRedisConnected) {
    try {
      await redis.setex(key, ttlSeconds, serialized);
      return;
    } catch {
      // fallback to memory
    }
  }

  // Memory fallback
  memoryCache.set(key, {
    value: serialized,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

/**
 * Resilient Cache Delete
 */
export async function deleteCache(key: string): Promise<void> {
  if (isRedisConnected) {
    try {
      await redis.del(key);
    } catch {
      // fallback
    }
  }
  memoryCache.delete(key);
}

/**
 * Check if Redis is live
 */
export function isCacheLive(): boolean {
  return isRedisConnected;
}
