import { NextRequest, NextResponse } from 'next/server';
import { validateCouponCode, getStoreSettingsRecord } from '@/lib/marketplaceStore';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { sanitizeText } from '@/lib/sanitizer';

export async function GET() {
  return NextResponse.json({
    success: true,
    settings: getStoreSettingsRecord(),
  });
}

export async function POST(request: NextRequest) {
  try {
    // 1. Rate Limiting Protection (OWASP A04) - Prevents Coupon Dictionary Brute-Forcing
    const rateCheck = await checkRateLimit(request, RateLimiters.coupon);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const body = await request.json().catch(() => ({}));
    const rawCode = body.code;
    const subtotalCents = Math.max(0, Math.floor(Number(body.subtotalCents) || 0));

    if (!rawCode || typeof rawCode !== 'string') {
      return NextResponse.json({ valid: false, error: 'Please enter a promo code.' }, { status: 400 });
    }

    const cleanCode = sanitizeText(rawCode, 30).toUpperCase();
    const result = validateCouponCode(cleanCode, subtotalCents);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ valid: false, error: 'Failed to validate coupon.' }, { status: 500 });
  }
}
