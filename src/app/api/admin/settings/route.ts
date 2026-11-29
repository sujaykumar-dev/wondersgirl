import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import {
  getStoreSettingsRecord,
  updateStoreSettingsRecord,
} from '@/lib/marketplaceStore';

export async function GET() {
  const rbac = await requireRole(['super_admin']);
  if (!rbac.authorized || !rbac.user) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
  }

  return NextResponse.json({ success: true, settings: getStoreSettingsRecord() });
}

export async function POST(request: NextRequest) {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const body = await request.json();
    const updated = updateStoreSettingsRecord({
      freeShippingThresholdPaise:
        body.freeShippingThresholdRupees !== undefined
          ? Math.round(Number(body.freeShippingThresholdRupees) * 100)
          : undefined,
      standardShippingPaise:
        body.standardShippingRupees !== undefined
          ? Math.round(Number(body.standardShippingRupees) * 100)
          : undefined,
      expressShippingPaise:
        body.expressShippingRupees !== undefined
          ? Math.round(Number(body.expressShippingRupees) * 100)
          : undefined,
      defaultCommissionPercent:
        body.defaultCommissionPercent !== undefined
          ? Number(body.defaultCommissionPercent)
          : undefined,
    });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'ADMIN_STORE_SETTINGS_UPDATED',
      details: `Updated global store config (Free Shipping: ₹${updated.freeShippingThresholdPaise / 100}, Default Commission: ${updated.defaultCommissionPercent}%).`,
      status: 'success',
    });

    return NextResponse.json({ success: true, settings: updated });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to update store settings' },
      { status: 400 }
    );
  }
}
