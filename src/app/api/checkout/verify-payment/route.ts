import { NextRequest, NextResponse } from 'next/server';
import { commitReservation } from '@/lib/inventoryReservation';
import { createOrderRecord, calculateAuthoritativeCartTotals } from '@/lib/marketplaceStore';
import { getCurrentUser } from '@/lib/auth';
import { checkRateLimit, createRateLimitResponse, RateLimiters, getClientIp } from '@/lib/rateLimiter';
import { logSecurityAudit } from '@/lib/rbac';
import { sanitizeText, sanitizeMultiline } from '@/lib/sanitizer';

export async function POST(request: NextRequest) {
  try {
    // 1. Rate Limiting Protection (OWASP A04)
    const rateCheck = await checkRateLimit(request, RateLimiters.checkout);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const clientIp = getClientIp(request);
    const body = await request.json().catch(() => ({}));
    const {
      reservationId,
      gateway = 'razorpay',
      customer,
      shippingAddress,
      items = [],
      totals,
      couponCode,
      shippingMethod = 'standard',
    } = body;

    // 2. Authoritative Price Recalculation & Tampering Defense (OWASP A08)
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cannot process order with empty items' },
        { status: 400 }
      );
    }

    const authTotals = calculateAuthoritativeCartTotals(items, couponCode, shippingMethod);
    if (!authTotals.isValid) {
      return NextResponse.json(
        { success: false, error: authTotals.error || 'Invalid item configuration or pricing error' },
        { status: 400 }
      );
    }

    // Verify client total against authoritative server-calculated total
    if (totals && typeof totals.totalCents === 'number') {
      const clientTotal = Math.round(totals.totalCents);
      if (Math.abs(clientTotal - authTotals.totalCents) > 100) {
        await logSecurityAudit({
          actorEmail: customer?.email || 'unknown',
          actorRole: 'guest',
          action: 'PRICE_TAMPERING_BLOCKED',
          details: `Order submission rejected: Client claimed total ₹${(clientTotal / 100).toFixed(2)}, authoritative server total is ₹${(authTotals.totalCents / 100).toFixed(2)}.`,
          ipAddress: clientIp,
          status: 'blocked',
        });
        return NextResponse.json(
          { success: false, error: 'Price discrepancy detected. Order verification rejected.' },
          { status: 400 }
        );
      }
    }

    const currentUser = await getCurrentUser();
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `WG-2026-${randomSuffix}`;

    // 3. Commit Redis Reservation permanently
    if (reservationId && typeof reservationId === 'string') {
      const cleanResId = sanitizeText(reservationId, 64);
      await commitReservation(cleanResId);
    }

    // 4. Sanitize customer contact & shipping details (OWASP A03)
    const cleanCustomerEmail = sanitizeText(
      customer?.email || currentUser?.email || 'customer@wondersgirl.com',
      120
    ).toLowerCase();
    const cleanCustomerName = sanitizeText(
      `${customer?.firstName || 'Valued'} ${customer?.lastName || 'Customer'}`.trim(),
      100
    );
    const cleanCustomerPhone = customer?.phone ? sanitizeText(customer.phone, 20) : undefined;

    const cleanShippingAddress = {
      address: sanitizeMultiline(shippingAddress?.address || '', 255),
      apartment: shippingAddress?.apartment ? sanitizeText(shippingAddress.apartment, 100) : undefined,
      city: sanitizeText(shippingAddress?.city || 'Bengaluru', 100),
      state: sanitizeText(shippingAddress?.state || 'Karnataka', 100),
      postalCode: sanitizeText(shippingAddress?.postalCode || '560001', 20),
      country: sanitizeText(shippingAddress?.country || 'India', 50),
    };

    // 5. Persist Order with Server Authoritative Pricing & Split Fulfillment
    const order = createOrderRecord({
      orderNumber,
      userId: currentUser?.id,
      customerEmail: cleanCustomerEmail,
      customerName: cleanCustomerName,
      customerPhone: cleanCustomerPhone,
      shippingAddress: cleanShippingAddress,
      subtotalCents: authTotals.subtotalCents,
      discountCents: authTotals.discountCents,
      couponCode: couponCode ? sanitizeText(couponCode, 30).toUpperCase() : undefined,
      shippingCents: authTotals.shippingCents,
      taxCents: authTotals.taxCents,
      totalCents: authTotals.totalCents,
      paymentIntentId: `pay_${Date.now()}`,
      paymentGateway: sanitizeText(gateway, 20),
      items: authTotals.resolvedItems,
    });

    await logSecurityAudit({
      actorEmail: cleanCustomerEmail,
      actorRole: currentUser?.role || 'patron',
      action: 'ORDER_PLACED_SUCCESS',
      details: `Created verified order ${order.orderNumber} for total ₹${(order.totalCents / 100).toFixed(2)} (${order.items.length} items).`,
      ipAddress: clientIp,
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
      totalCents: order.totalCents,
      customerEmail: order.customerEmail,
      customerName: order.customerName,
    });
  } catch (error) {
    console.error('[Verify Payment API Error]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify payment and create order' },
      { status: 500 }
    );
  }
}
