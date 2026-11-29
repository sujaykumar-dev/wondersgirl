import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import {
  getVendorOrdersList,
  updateVendorOrderFulfillmentRecord,
} from '@/lib/marketplaceStore';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { sanitizeText } from '@/lib/sanitizer';

export async function GET(request: NextRequest) {
  const rateCheck = await checkRateLimit(request, RateLimiters.artisan);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  const rbac = await requireRole(['artisan_vendor', 'super_admin']);
  if (!rbac.authorized || !rbac.user) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
  }

  const orders = getVendorOrdersList(rbac.user.id);
  return NextResponse.json({ success: true, orders });
}

export async function POST(request: NextRequest) {
  try {
    const rateCheck = await checkRateLimit(request, RateLimiters.artisan);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const rbac = await requireRole(['artisan_vendor', 'super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const body = await request.json().catch(() => ({}));
    const { orderId, itemStatus, courierName, trackingNumber } = body;

    const cleanOrderId = sanitizeText(orderId, 64);
    const cleanCourier = courierName ? sanitizeText(courierName, 50) : undefined;
    const cleanTracking = trackingNumber ? sanitizeText(trackingNumber, 50) : undefined;

    if (!cleanOrderId || !['packed', 'shipped', 'delivered'].includes(itemStatus)) {
      return NextResponse.json(
        { success: false, error: 'Valid orderId and status (packed, shipped, delivered) are required' },
        { status: 400 }
      );
    }

    const updated = updateVendorOrderFulfillmentRecord(cleanOrderId, rbac.user.id, itemStatus, {
      courierName: cleanCourier,
      trackingNumber: cleanTracking,
    });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'SELLER_ORDER_FULFILLMENT_UPDATED',
      details: `Seller marked items in order ${updated.orderNumber} as '${itemStatus}' (Courier: ${cleanCourier || 'N/A'}, AWB: ${cleanTracking || 'N/A'}).`,
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      order: updated,
      message: `Order ${updated.orderNumber} updated to ${itemStatus}.`,
    });
  } catch (error) {
    const msg = (error as Error).message;
    if (msg === 'FORBIDDEN_VENDOR_SCOPE') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Order does not contain items assigned to your store.' },
        { status: 403 }
      );
    }
    return NextResponse.json({ success: false, error: msg || 'Failed to update order fulfillment' }, { status: 400 });
  }
}
