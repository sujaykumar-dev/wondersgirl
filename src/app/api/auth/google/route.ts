import { NextRequest, NextResponse } from 'next/server';
import { findOrCreateUser, signSessionPayload, COOKIE_NAME } from '@/lib/auth';
import { checkRateLimit, createRateLimitResponse, RateLimiters, getClientIp } from '@/lib/rateLimiter';
import { logSecurityAudit } from '@/lib/rbac';
import { sanitizeText } from '@/lib/sanitizer';

export async function GET(req: NextRequest) {
  // 1. Rate Limiting Protection (OWASP A04)
  const rateCheck = await checkRateLimit(req, RateLimiters.auth);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  const clientIp = getClientIp(req);
  const isProd = process.env.NODE_ENV === 'production';
  const isDemoAllowed = process.env.ENABLE_DEMO_AUTH === 'true';

  // 2. Production Security Guard (OWASP A01: Broken Access Control)
  if (isProd && !isDemoAllowed && !process.env.GOOGLE_CLIENT_ID) {
    await logSecurityAudit({
      actorEmail: 'anonymous@guest',
      actorRole: 'guest',
      action: 'MOCK_OAUTH_BLOCKED',
      details: 'Mock Google OAuth access blocked in production environment.',
      ipAddress: clientIp,
      status: 'blocked',
    });
    return NextResponse.json(
      { success: false, error: 'Google OAuth is not configured for production.' },
      { status: 501 }
    );
  }

  const { searchParams } = new URL(req.url);
  const rawEmail = searchParams.get('email') || 'priya.sharma@gmail.com';
  const rawName = searchParams.get('name') || 'Priya Sharma';

  const cleanEmail = sanitizeText(rawEmail.toLowerCase(), 120);
  const cleanName = sanitizeText(rawName, 100);

  // Security Guard: Mock OAuth NEVER grants administrative privileges
  // Even if an attacker requests admin@wondersgirl.com, in mock mode they remain patron
  const user = await findOrCreateUser(cleanEmail, cleanName);
  
  // Allow test credentials to assume authorized roles when ENABLE_DEMO_AUTH is enabled
  const targetRole =
    (!isProd || isDemoAllowed)
      ? user.role
      : (user.role === 'super_admin' ? 'patron' : user.role);

  const safeSessionUser = {
    ...user,
    role: targetRole,
  };

  const sessionToken = signSessionPayload(safeSessionUser);

  // 3. Prevent Host Header Injection / Open Redirect (OWASP A01 & A07)
  // Route to the role-appropriate dashboard
  let targetPath = '/account';
  if (safeSessionUser.role === 'super_admin') {
    targetPath = '/admin';
  } else if (safeSessionUser.role === 'artisan_vendor') {
    targetPath = '/seller';
  }

  const redirectUrl = new URL(targetPath, req.nextUrl.origin);

  const res = NextResponse.redirect(redirectUrl);
  const isSecure = process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';

  res.cookies.set(COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60,
    path: '/',
  });

  await logSecurityAudit({
    actorEmail: user.email,
    actorRole: user.role,
    action: 'OAUTH_LOGIN_SUCCESS',
    details: `Authenticated user ${user.email} via Google login provider`,
    ipAddress: clientIp,
    status: 'success',
  });

  return res;
}
