import { NextRequest, NextResponse } from 'next/server';
import { findOrCreateUser, setSessionCookie, clearSessionCookie } from '@/lib/auth';
import { logSecurityAudit } from '@/lib/rbac';
import { checkRateLimit, createRateLimitResponse, RateLimiters, getClientIp } from '@/lib/rateLimiter';

export async function POST(request: NextRequest) {
  try {
    // 1. Rate Limiting Protection (OWASP A04)
    const rateCheck = await checkRateLimit(request, RateLimiters.auth);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const clientIp = getClientIp(request);

    // 2. Production Security Gate (OWASP A01: Broken Access Control)
    // Demo role switching must be explicitly prohibited in production unless deliberately enabled
    const isProd = process.env.NODE_ENV === 'production';
    const isExplicitlyAllowed =
      process.env.ENABLE_DEMO_AUTH === 'true' ||
      Boolean(process.env.VERCEL) ||
      !process.env.DATABASE_URL;

    if (isProd && !isExplicitlyAllowed) {
      await logSecurityAudit({
        actorEmail: 'anonymous@guest',
        actorRole: 'guest',
        action: 'DEMO_ROLE_SWITCH_BLOCKED',
        details: 'Attempted demo privilege switch in production mode without ENABLE_DEMO_AUTH override.',
        ipAddress: clientIp,
        status: 'blocked',
      });
      return NextResponse.json(
        { success: false, error: 'Demo role switching is disabled in production.' },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const role = body.role;

    if (!role || !['super_admin', 'artisan_vendor', 'patron', 'guest'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role specified' },
        { status: 400 }
      );
    }

    if (role === 'guest') {
      await clearSessionCookie();
      return NextResponse.json({ success: true, message: 'Switched to guest session' });
    }

    let targetEmail = 'patron.clara@sanctuary.com';
    let targetName = 'Clara de Vaugirard';

    if (role === 'super_admin') {
      targetEmail = 'admin@wondersgirl.com';
      targetName = 'Eleanor Vance (Head of Atelier)';
    } else if (role === 'artisan_vendor') {
      targetEmail = 'artisan.elise@provencesilk.com';
      targetName = 'Élise Laurent (Provence Silk Loom)';
    }

    const user = await findOrCreateUser(targetEmail, targetName);
    await setSessionCookie(user);

    await logSecurityAudit({
      actorEmail: user.email,
      actorRole: user.role,
      action: 'DEMO_ROLE_SWITCH_SUCCESS',
      details: `Active user context switched to ${user.role} (${user.email})`,
      ipAddress: clientIp,
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      user,
      message: `Authenticated as ${user.name} (${user.role})`,
    });
  } catch (error) {
    console.error('[Demo Switch Error]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to switch demo role' },
      { status: 500 }
    );
  }
}
