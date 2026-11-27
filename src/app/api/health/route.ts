import { NextResponse } from 'next/server';
import { checkDatabaseConnection } from '@/db';
import { redis } from '@/lib/redis';

export const dynamic = 'force-dynamic';

export async function GET() {
  const startTime = Date.now();
  const mem = process.memoryUsage();

  // Test Database Connection
  let dbStatus = 'disconnected';
  let dbLatencyMs = 0;
  try {
    const dbStart = Date.now();
    const isDbAlive = await checkDatabaseConnection();
    dbLatencyMs = Date.now() - dbStart;
    dbStatus = isDbAlive ? 'connected' : 'fallback-mode';
  } catch {
    dbStatus = 'error';
  }

  // Test Redis Connection
  let redisStatus = 'disconnected';
  let redisLatencyMs = 0;
  try {
    if (redis && redis.status === 'ready') {
      const rStart = Date.now();
      await redis.ping();
      redisLatencyMs = Date.now() - rStart;
      redisStatus = 'connected';
    } else {
      redisStatus = 'memory-fallback';
    }
  } catch {
    redisStatus = 'memory-fallback';
  }

  const memoryMb = {
    rss: Math.round((mem.rss / 1024 / 1024) * 100) / 100,
    heapTotal: Math.round((mem.heapTotal / 1024 / 1024) * 100) / 100,
    heapUsed: Math.round((mem.heapUsed / 1024 / 1024) * 100) / 100,
  };

  const totalResponseTimeMs = Date.now() - startTime;
  const isHealthy = memoryMb.rss < 250; // Under 250MB requirement

  return NextResponse.json(
    {
      status: isHealthy ? 'healthy' : 'memory-warning',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      environment: process.env.NODE_ENV || 'production',
      platform: 'Hostinger Cloud Standalone',
      memoryUsageMb: memoryMb,
      memoryCeilingPassed: memoryMb.rss < 250,
      responseTimeMs: totalResponseTimeMs,
      services: {
        mysql: { status: dbStatus, latencyMs: dbLatencyMs },
        redis: { status: redisStatus, latencyMs: redisLatencyMs },
      },
      botanicalSanctuaryVersion: '1.0.0',
    },
    { status: 200 }
  );
}
