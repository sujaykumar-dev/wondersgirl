import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import {
  getCouponsList,
  createCouponRecord,
  toggleCouponRecord,
} from '@/lib/marketplaceStore';

export async function GET() {
  const rbac = await requireRole(['super_admin']);
  if (!rbac.authorized || !rbac.user) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
  }

  return NextResponse.json({ success: true, coupons: getCouponsList() });
}

export async function POST(request: NextRequest) {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const body = await request.json();
    const coupon = createCouponRecord({
      code: body.code,
      discountPercent: Number(body.discountPercent),
      minOrderRupees: Number(body.minOrderRupees || 0),
      maxUses: Number(body.maxUses || 500),
    });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'ADMIN_COUPON_CREATED',
      details: `Created promo code "${coupon.code}" (${coupon.discountPercent}% off).`,
      status: 'success',
    });

    return NextResponse.json({ success: true, coupon });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to create coupon' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const body = await request.json();
    const updated = toggleCouponRecord(body.id);

    return NextResponse.json({ success: true, coupon: updated });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to toggle coupon' },
      { status: 400 }
    );
  }
}
