import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import {
  getCustomerOrdersList,
  getReturnRequestsList,
  cancelCustomerOrder,
  createReturnRequestRecord,
} from '@/lib/marketplaceStore';
import { logSecurityAudit } from '@/lib/rbac';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { sanitizeText, sanitizeMultiline } from '@/lib/sanitizer';

export async function GET(request: NextRequest) {
  const rateCheck = await checkRateLimit(request, RateLimiters.generalApi);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    orders: getCustomerOrdersList(user.email),
    returnRequests: getReturnRequestsList(user.email),
  });
}

export async function POST(request: NextRequest) {
  try {
    const rateCheck = await checkRateLimit(request, RateLimiters.generalApi);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { action, orderId, reason } = body;
    const cleanOrderId = sanitizeText(orderId, 64);

    if (action === 'cancel') {
      const updated = cancelCustomerOrder(cleanOrderId, user.email);
      await logSecurityAudit({
        actorEmail: user.email,
        actorRole: user.role,
        action: 'CUSTOMER_ORDER_CANCELLED',
        details: `Customer cancelled order ${updated.orderNumber}. Stock automatically restored.`,
        status: 'success',
      });
      return NextResponse.json({ success: true, order: updated });
    }

    if (action === 'request_return') {
      const cleanReason = sanitizeMultiline(reason || '', 500);
      if (!cleanReason || cleanReason.length < 5) {
        return NextResponse.json(
          { success: false, error: 'Please provide a valid reason for your return request (min 5 characters).' },
          { status: 400 }
        );
      }
      const reqRecord = createReturnRequestRecord({
        orderId: cleanOrderId,
        userEmail: user.email,
        reason: cleanReason,
      });
      await logSecurityAudit({
        actorEmail: user.email,
        actorRole: user.role,
        action: 'CUSTOMER_RETURN_REQUESTED',
        details: `Return requested for order ${reqRecord.orderNumber}: "${reqRecord.reason}"`,
        status: 'success',
      });
      return NextResponse.json({ success: true, returnRequest: reqRecord });
    }

    return NextResponse.json({ success: false, error: 'Unsupported action' }, { status: 400 });
  } catch (error) {
    const msg = (error as Error).message;
    const status = msg === 'FORBIDDEN_ORDER_OWNER' ? 403 : 400;
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}
