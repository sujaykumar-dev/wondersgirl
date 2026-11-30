import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redis } from './redis';
import { db, users, checkDatabaseConnection } from '@/db';
import { eq } from 'drizzle-orm';
import { findOrRegisterUserRecord, getAllUsersList } from './marketplaceStore';

// Ensure robust cryptographic secret for HMAC signatures
const ENV_SECRET = process.env.AUTH_SECRET;
if (process.env.NODE_ENV === 'production' && (!ENV_SECRET || ENV_SECRET.length < 32)) {
  console.warn('[SECURITY WARNING] In production, AUTH_SECRET should be set in env. Using deterministic process-consistent fallback.');
}
const AUTH_SECRET =
  ENV_SECRET && ENV_SECRET.length >= 32
    ? ENV_SECRET
    : crypto
        .createHash('sha256')
        .update(
          `wg-auth-fallback:${process.env.VERCEL_PROJECT_ID || 'local'}:wondersgirl-botanical-sanctuary-auth-secret-key-2026`
        )
        .digest('hex');
export const COOKIE_NAME = 'wg_session';

export type UserRole = 'super_admin' | 'artisan_vendor' | 'support_agent' | 'patron' | 'guest';

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  loyaltyTier: 'Silver Sage' | 'Golden Ochre' | 'Obsidian Sanctum';
  loyaltyPoints: number;
}

// In-memory fallback for magic tokens when Redis is reconnecting
const memoryMagicTokens = new Map<string, { email: string; expiresAt: number }>();
// In-memory fallback for registered users in demo mode
const memoryUsers = new Map<string, UserSession>([
  [
    'admin@wondersgirl.com',
    {
      id: 'usr_super_admin_01',
      email: 'admin@wondersgirl.com',
      name: 'Eleanor Vance (Head of Atelier)',
      role: 'super_admin',
      loyaltyTier: 'Obsidian Sanctum',
      loyaltyPoints: 9999,
    },
  ],
  [
    'artisan.elise@provencesilk.com',
    {
      id: 'usr_artisan_elise',
      email: 'artisan.elise@provencesilk.com',
      name: 'Élise Laurent (Provence Silk Loom)',
      role: 'artisan_vendor',
      loyaltyTier: 'Golden Ochre',
      loyaltyPoints: 1200,
    },
  ],
  [
    'patron.clara@sanctuary.com',
    {
      id: 'usr_clara_vaugirard',
      email: 'patron.clara@sanctuary.com',
      name: 'Clara de Vaugirard',
      role: 'patron',
      loyaltyTier: 'Golden Ochre',
      loyaltyPoints: 680,
    },
  ],
  [
    'care.raghav@wondersgirl.com',
    {
      id: 'usr_care_raghav_01',
      email: 'care.raghav@wondersgirl.com',
      name: 'Raghav Menon (Senior Support Lead)',
      role: 'support_agent',
      loyaltyTier: 'Obsidian Sanctum',
      loyaltyPoints: 3400,
    },
  ],
]);

/**
 * Sign session payload with HMAC-SHA256
 */
export function signSessionPayload(data: object): string {
  const payload = Buffer.from(JSON.stringify(data)).toString('base64url');
  const signature = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

/**
 * Verify HMAC-SHA256 session token
 */
export function verifySessionToken(token: string): UserSession | null {
  try {
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return null;

    const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
    const sigBuffer = Buffer.from(signature);
    const expectedSigBuffer = Buffer.from(expectedSig);
    if (
      sigBuffer.length !== expectedSigBuffer.length ||
      !crypto.timingSafeEqual(sigBuffer, expectedSigBuffer)
    ) {
      return null;
    }

    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.id || !data.email) return null;
    return data as UserSession;
  } catch {
    return null;
  }
}

/**
 * Generate cryptographic magic link token (15-min TTL)
 */
export async function createMagicLink(email: string): Promise<{ token: string; url: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + 15 * 60 * 1000;

  try {
    if (redis) {
      await redis.set(`wg:magic_token:${token}`, cleanEmail, 'EX', 900);
    } else {
      memoryMagicTokens.set(token, { email: cleanEmail, expiresAt });
    }
  } catch (err) {
    console.warn('Redis magic token error, using memory fallback:', (err as Error).message);
    memoryMagicTokens.set(token, { email: cleanEmail, expiresAt });
  }

  const origin = process.env.NEXT_PUBLIC_APP_URL || '';
  const url = origin ? `${origin}/api/auth/verify?token=${token}` : `/api/auth/verify?token=${token}`;
  return { token, url };
}

/**
 * Verify magic link token
 */
export async function verifyMagicToken(token: string): Promise<string | null> {
  try {
    if (redis) {
      const email = await redis.get(`wg:magic_token:${token}`);
      if (email) {
        await redis.del(`wg:magic_token:${token}`);
        return email;
      }
    }
  } catch (err) {
    console.warn('Redis read token error, trying memory fallback:', (err as Error).message);
  }

  const mem = memoryMagicTokens.get(token);
  if (mem && mem.expiresAt > Date.now()) {
    memoryMagicTokens.delete(token);
    return mem.email;
  }

  return null;
}

/**
 * Find or create user in MySQL / memory
 */
export async function findOrCreateUser(email: string, name?: string): Promise<UserSession> {
  const cleanEmail = email.trim().toLowerCase();
  const dbConnected = await checkDatabaseConnection();

  if (dbConnected) {
    try {
      const existing = await db.select().from(users).where(eq(users.email, cleanEmail)).limit(1);
      if (existing.length > 0) {
        const u = existing[0];
        return {
          id: u.id,
          email: u.email,
          name: u.name || cleanEmail.split('@')[0],
          role: (u.role as UserRole) || 'patron',
          loyaltyTier: (u.loyaltyTier as 'Silver Sage' | 'Golden Ochre' | 'Obsidian Sanctum') || 'Silver Sage',
          loyaltyPoints: u.loyaltyPoints || 100,
        };
      }

      // Determine initial role
      let initialRole: UserRole = 'patron';
      if (cleanEmail === 'admin@wondersgirl.com' || cleanEmail.startsWith('admin.')) {
        initialRole = 'super_admin';
      } else if (cleanEmail.startsWith('artisan.') || cleanEmail.includes('artisan') || cleanEmail.includes('seller')) {
        initialRole = 'artisan_vendor';
      } else if (cleanEmail.startsWith('care.') || cleanEmail.startsWith('support.') || cleanEmail.includes('support')) {
        initialRole = 'support_agent';
      }

      // Create new user with 100 welcome loyalty points
      const newUserId = `usr_${crypto.randomBytes(8).toString('hex')}`;
      const defaultName = name || cleanEmail.split('@')[0];
      await db.insert(users).values({
        id: newUserId,
        email: cleanEmail,
        name: defaultName,
        role: initialRole,
        loyaltyTier: 'Silver Sage',
        loyaltyPoints: 100,
      });

      return {
        id: newUserId,
        email: cleanEmail,
        name: defaultName,
        role: initialRole,
        loyaltyTier: 'Silver Sage',
        loyaltyPoints: 100,
      };
    } catch (err) {
      console.warn('Error querying users table, using fallback:', (err as Error).message);
    }
  }

  // Store-backed persistent fallback
  const regUser = findOrRegisterUserRecord(cleanEmail, name);
  return {
    id: regUser.id,
    email: regUser.email,
    name: regUser.name,
    role: regUser.role,
    loyaltyTier: regUser.loyaltyTier,
    loyaltyPoints: regUser.loyaltyPoints,
  };
}

/**
 * Get current authenticated user from session cookie
 */
export async function getCurrentUser(): Promise<UserSession | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(COOKIE_NAME);
    if (!sessionCookie || !sessionCookie.value) {
      return null;
    }
    const decoded = verifySessionToken(sessionCookie.value);
    if (!decoded) return null;

    // Reflect live admin role/suspension overrides immediately
    const liveUser = getAllUsersList().find(
      (u) => u.id === decoded.id || u.email.toLowerCase() === decoded.email.toLowerCase()
    );
    if (liveUser) {
      if (liveUser.isSuspended) return null;
      return {
        ...decoded,
        role: liveUser.role,
        loyaltyPoints: liveUser.loyaltyPoints,
        loyaltyTier: liveUser.loyaltyTier,
      };
    }

    return decoded;
  } catch {
    return null;
  }
}

/**
 * Set session cookie
 */
export async function setSessionCookie(user: UserSession): Promise<void> {
  const cookieStore = await cookies();
  const token = signSessionPayload(user);
  const isSecure = process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60, // 30 days
    path: '/',
  });
}

/**
 * Clear session cookie
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
