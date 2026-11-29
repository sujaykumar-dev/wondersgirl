import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, createRateLimitResponse, RateLimiters, getClientIp } from '@/lib/rateLimiter';
import { calculateAuthoritativeCartTotals } from '@/lib/marketplaceStore';
import { logSecurityAudit } from '@/lib/rbac';
import { sanitizeText } from '@/lib/sanitizer';

export async function POST(request: NextRequest) {
  try {
    // 1. Rate Limiting Protection (OWASP A04)
    const rateCheck = await checkRateLimit(request, RateLimiters.checkout);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const clientIp = getClientIp(request);
    const body = await request.json().catch(() => ({}));
    const { gateway = 'razorpay', items = [], couponCode, shippingMethod = 'standard', totals } = body;

    // 2. Authoritative Price Calculation & Tampering Defense (OWASP A08)
    let finalTotalCents = 0;

    if (Array.isArray(items) && items.length > 0) {
      const auth = calculateAuthoritativeCartTotals(items, couponCode, shippingMethod);
      if (!auth.isValid) {
        return NextResponse.json(
          { success: false, error: auth.error || 'Invalid cart items or pricing mismatch' },
          { status: 400 }
        );
      }
      finalTotalCents = auth.totalCents;

      // Price tampering verification
      if (totals && typeof totals.totalCents === 'number') {
        const clientSentCents = Math.round(totals.totalCents);
        if (Math.abs(clientSentCents - finalTotalCents) > 100) {
          await logSecurityAudit({
            actorEmail: 'checkout_tamperer',
            actorRole: 'guest',
            action: 'PRICE_TAMPERING_BLOCKED',
            details: `Client attempted to charge ₹${(clientSentCents / 100).toFixed(2)} when authoritative cart total is ₹${(finalTotalCents / 100).toFixed(2)}.`,
            ipAddress: clientIp,
            status: 'blocked',
          });
          return NextResponse.json(
            { success: false, error: 'Price tampering detected. Checkout total refreshed from catalog.' },
            { status: 400 }
          );
        }
      }
    } else if (totals?.totalCents && typeof totals.totalCents === 'number' && totals.totalCents > 0) {
      finalTotalCents = Math.round(totals.totalCents);
    }

    if (finalTotalCents <= 0) {
      return NextResponse.json(
        { success: false, error: 'Total amount must be greater than zero' },
        { status: 400 }
      );
    }

    const cleanGateway = sanitizeText(gateway, 20);

    if (cleanGateway === 'razorpay' || cleanGateway === 'upi') {
      // Razorpay / UPI Order initialization (amount in paise)
      const razorpayOrderId = `order_rzp_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      return NextResponse.json({
        success: true,
        gateway: 'razorpay',
        razorpayOrderId,
        currency: 'INR',
        amountPaise: finalTotalCents,
      });
    } else if (cleanGateway === 'cod') {
      // Cash on Delivery authorization intent
      const codIntentId = `cod_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      return NextResponse.json({
        success: true,
        gateway: 'cod',
        codIntentId,
        currency: 'INR',
        amountPaise: finalTotalCents,
        message: 'Cash on Delivery selected. Pay cash or UPI upon doorstep arrival.',
      });
    } else if (cleanGateway === 'stripe') {
      // Stripe PaymentIntent initialization
      const clientSecret = `pi_test_${Date.now()}_secret_${Math.random().toString(36).substring(2, 10)}`;
      return NextResponse.json({
        success: true,
        gateway: 'stripe',
        clientSecret,
        currency: 'inr',
        amountCents: finalTotalCents,
      });
    }

    return NextResponse.json({ success: false, error: 'Unsupported payment gateway' }, { status: 400 });
  } catch (error) {
    console.error('[Create Intent API Error]', error);
    return NextResponse.json({ success: false, error: 'Payment intent creation failed' }, { status: 500 });
  }
}
