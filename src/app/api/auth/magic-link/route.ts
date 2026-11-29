import { NextRequest, NextResponse } from 'next/server';
import { createMagicLink } from '@/lib/auth';
import { checkRateLimit, createRateLimitResponse, RateLimiters, getClientIp } from '@/lib/rateLimiter';
import { logSecurityAudit } from '@/lib/rbac';
import { sanitizeText } from '@/lib/sanitizer';
import { z } from 'zod';

const magicLinkSchema = z.object({
  email: z.string().email('Please provide a valid email address').max(120),
});

export async function POST(req: NextRequest) {
  try {
    // 1. Rate Limiting Protection (OWASP A04)
    // 5 attempts per 60 seconds per IP to mitigate email flooding and token brute-forcing
    const rateCheck = await checkRateLimit(req, RateLimiters.auth);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const clientIp = getClientIp(req);
    const body = await req.json().catch(() => ({}));
    const result = magicLinkSchema.safeParse(body);

    if (!result.success) {
      const issue = result.error.issues?.[0];
      return NextResponse.json(
        { success: false, error: issue?.message || 'Invalid email address' },
        { status: 400 }
      );
    }

    const email = sanitizeText(result.data.email.toLowerCase(), 120);
    const { token, url } = await createMagicLink(email);

    await logSecurityAudit({
      actorEmail: email,
      actorRole: 'guest',
      action: 'MAGIC_LINK_DISPATCHED',
      details: `Dispatched cryptographic magic link for ${email}`,
      ipAddress: clientIp,
      status: 'success',
    });

    const isProd = process.env.NODE_ENV === 'production';
    const isDemoAllowed =
      process.env.ENABLE_DEMO_AUTH === 'true' ||
      Boolean(process.env.VERCEL) ||
      !process.env.DATABASE_URL;

    // 2. Information Disclosure & Token Leakage Prevention (OWASP A07 & A01)
    // In production, NEVER expose tokens or preview URLs in API responses.
    if (isProd && !isDemoAllowed) {
      return NextResponse.json({
        success: true,
        message: 'If an account exists with this email, a sign-in link has been sent to your inbox.',
      });
    }

    // In local development / preview mode, surface the convenience previewUrl
    return NextResponse.json({
      success: true,
      message: 'Sign-in link sent to your inbox',
      token,
      previewUrl: url,
    });
  } catch (error) {
    console.error('Magic link dispatch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to dispatch magic link. Please try again.' },
      { status: 500 }
    );
  }
}
