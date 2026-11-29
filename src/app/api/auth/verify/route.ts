import { NextRequest, NextResponse } from 'next/server';
import { verifyMagicToken, findOrCreateUser, signSessionPayload, COOKIE_NAME } from '@/lib/auth';
import { checkRateLimit, createRateLimitResponse, RateLimiters, getClientIp } from '@/lib/rateLimiter';
import { logSecurityAudit } from '@/lib/rbac';

export async function GET(req: NextRequest) {
  // 1. Rate Limiting Protection (OWASP A04)
  const rateCheck = await checkRateLimit(req, RateLimiters.auth);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  const clientIp = getClientIp(req);
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  // 2. Prevent Host Header Injection (OWASP A01 & A07)
  const baseOrigin = req.nextUrl.origin;

  if (!token || !/^[0-9a-fA-F]{64}$/.test(token)) {
    return NextResponse.redirect(new URL('/account/login?error=missing_token', baseOrigin));
  }

  const email = await verifyMagicToken(token);
  if (!email) {
    await logSecurityAudit({
      actorEmail: 'unknown',
      actorRole: 'guest',
      action: 'INVALID_MAGIC_TOKEN_ATTEMPT',
      details: 'Attempted verification with invalid or expired magic token',
      ipAddress: clientIp,
      status: 'blocked',
    });
    return NextResponse.redirect(new URL('/account/login?error=expired_token', baseOrigin));
  }

  const user = await findOrCreateUser(email);
  const sessionToken = signSessionPayload(user);

  // Smart redirect based on authenticated role
  let targetPath = '/account';
  if (user.role === 'super_admin') {
    targetPath = '/admin';
  } else if (user.role === 'artisan_vendor') {
    targetPath = '/artisan';
  }

  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || 'localhost:3000';
  const cleanHost = host.includes('0.0.0.0') ? host.replace('0.0.0.0', 'localhost') : host;
  const protocol = req.headers.get('x-forwarded-proto') || (req.url.startsWith('https') ? 'https' : 'http');
  const redirectUrl = new URL(targetPath, `${protocol}://${cleanHost}`);
  const res = NextResponse.redirect(redirectUrl);

  const isSecure =
    process.env.COOKIE_SECURE === 'true' ||
    process.env.NODE_ENV === 'production' ||
    req.nextUrl.protocol === 'https:';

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
    action: 'MAGIC_LINK_VERIFICATION_SUCCESS',
    details: `Authenticated user ${user.email} (${user.role}) via magic link`,
    ipAddress: clientIp,
    status: 'success',
  });

  return res;
}
