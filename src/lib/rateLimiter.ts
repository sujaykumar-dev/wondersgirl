import { NextRequest, NextResponse } from 'next/server';
import { redis, isCacheLive } from './redis';
import { logSecurityAudit } from './rbac';

export interface RateLimitConfig {
  namespace: string;
  maxRequests: number;
  windowSeconds: number;
  blockDurationSeconds?: number;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
  retryAfterSeconds: number;
  clientIp: string;
}

// In-memory fallback sliding window cache: Map<key, timestamp[]>
const memoryRateLimitStore = new Map<string, number[]>();

// Periodic cleanup of stale memory records (every 2 minutes)
if (typeof setInterval !== 'undefined') {
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of memoryRateLimitStore.entries()) {
      const validTimestamps = timestamps.filter((t) => now - t < 120000);
      if (validTimestamps.length === 0) {
        memoryRateLimitStore.delete(key);
      } else {
        memoryRateLimitStore.set(key, validTimestamps);
      }
    }
  }, 120000);
  if (cleanupTimer.unref) {
    cleanupTimer.unref();
  }
}

/**
 * Extract verified client IP from request headers
 */
export function getClientIp(req: NextRequest): string {
  // Cloudflare header
  const cfConnectingIp = req.headers.get('cf-connecting-ip');
  if (cfConnectingIp && isValidIp(cfConnectingIp.trim())) {
    return cfConnectingIp.trim();
  }

  // Standard X-Real-IP
  const xRealIp = req.headers.get('x-real-ip');
  if (xRealIp && isValidIp(xRealIp.trim())) {
    return xRealIp.trim();
  }

  // X-Forwarded-For header (first entry is the client IP)
  const xForwardedFor = req.headers.get('x-forwarded-for');
  if (xForwardedFor) {
    const ips = xForwardedFor.split(',').map((ip) => ip.trim());
    for (const ip of ips) {
      if (isValidIp(ip)) {
        return ip;
      }
    }
  }

  return '127.0.0.1';
}

function isValidIp(ip: string): boolean {
  // Simple IPv4 / IPv6 validation
  const ipv4Pattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  const ipv6Pattern = /^[0-9a-fA-F:]+$/;
  return ipv4Pattern.test(ip) || (ipv6Pattern.test(ip) && ip.includes(':'));
}

/**
 * Check rate limit for a request using sliding-window algorithm
 */
export async function checkRateLimit(
  req: NextRequest,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const clientIp = getClientIp(req);
  const now = Date.now();
  const windowMs = config.windowSeconds * 1000;
  const key = `rl:${config.namespace}:${clientIp}`;

  // 1. Try Redis sliding window via sorted set if live
  if (isCacheLive() && redis && redis.status === 'ready') {
    try {
      const clearBefore = now - windowMs;
      const pipeline = redis.pipeline();

      // Remove timestamps older than window
      pipeline.zremrangebyscore(key, 0, clearBefore);
      // Count current valid requests
      pipeline.zcard(key);
      // Add current request timestamp
      pipeline.zadd(key, now, `${now}-${Math.random()}`);
      // Set key TTL
      pipeline.expire(key, config.windowSeconds + 1);

      const results = await pipeline.exec();
      const currentCount = (results?.[1]?.[1] as number) || 0;

      const remaining = Math.max(0, config.maxRequests - currentCount - 1);
      const success = currentCount < config.maxRequests;
      const resetSeconds = Math.ceil(config.windowSeconds);
      const retryAfterSeconds = success ? 0 : Math.ceil(config.windowSeconds);

      if (!success) {
        await logSecurityAudit({
          actorEmail: 'rate_limited_client',
          actorRole: 'guest',
          action: 'RATE_LIMIT_EXCEEDED',
          details: `Rate limit of ${config.maxRequests} req/${config.windowSeconds}s exceeded for endpoint group '${config.namespace}'.`,
          ipAddress: clientIp,
          status: 'blocked',
        });
      }

      return {
        success,
        limit: config.maxRequests,
        remaining,
        resetSeconds,
        retryAfterSeconds,
        clientIp,
      };
    } catch (err) {
      console.warn('[RateLimiter] Redis failure, falling back to memory:', (err as Error).message);
    }
  }

  // 2. In-memory sliding window fallback
  const timestamps = memoryRateLimitStore.get(key) || [];
  const clearBefore = now - windowMs;
  const validTimestamps = timestamps.filter((t) => t > clearBefore);

  const currentCount = validTimestamps.length;
  const success = currentCount < config.maxRequests;
  const resetSeconds = Math.ceil(config.windowSeconds);
  const retryAfterSeconds = success ? 0 : Math.ceil(config.windowSeconds);
  const remaining = Math.max(0, config.maxRequests - currentCount - 1);

  if (success) {
    validTimestamps.push(now);
    memoryRateLimitStore.set(key, validTimestamps);
  } else {
    await logSecurityAudit({
      actorEmail: 'rate_limited_client',
      actorRole: 'guest',
      action: 'RATE_LIMIT_EXCEEDED',
      details: `Rate limit of ${config.maxRequests} req/${config.windowSeconds}s exceeded for endpoint group '${config.namespace}' (in-memory guard).`,
      ipAddress: clientIp,
      status: 'blocked',
    });
  }

  return {
    success,
    limit: config.maxRequests,
    remaining,
    resetSeconds,
    retryAfterSeconds,
    clientIp,
  };
}

/**
 * Standard HTTP 429 response helper with RFC rate-limiting headers
 */
export function createRateLimitResponse(result: RateLimitResult): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: 'Too Many Requests',
      message: `You have made too many requests. Please wait ${result.retryAfterSeconds} seconds before retrying.`,
      retryAfter: result.retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(result.retryAfterSeconds),
        'X-RateLimit-Limit': String(result.limit),
        'X-RateLimit-Remaining': String(result.remaining),
        'X-RateLimit-Reset': String(Math.floor(Date.now() / 1000) + result.resetSeconds),
      },
    }
  );
}

/**
 * Pre-configured rate limiters for core business operations
 */
export const RateLimiters = {
  // Auth endpoints: 5 attempts per 60 seconds (prevents brute forcing & spam)
  auth: {
    namespace: 'auth',
    maxRequests: 5,
    windowSeconds: 60,
  },
  // Checkout & Reservation: 10 requests per 60 seconds (prevents inventory locking)
  checkout: {
    namespace: 'checkout',
    maxRequests: 10,
    windowSeconds: 60,
  },
  // Coupon verification: 15 checks per 60 seconds (prevents code brute-forcing)
  coupon: {
    namespace: 'coupon',
    maxRequests: 15,
    windowSeconds: 60,
  },
  // Artisan inventory updates & order fulfillment: 30 requests per 60 seconds
  artisan: {
    namespace: 'artisan',
    maxRequests: 30,
    windowSeconds: 60,
  },
  // General write API: 60 requests per 60 seconds
  generalApi: {
    namespace: 'api',
    maxRequests: 60,
    windowSeconds: 60,
  },
};
