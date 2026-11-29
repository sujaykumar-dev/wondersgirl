import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import {
  getVendorProfilesList,
  getVendorEarningsSummary,
  getVendorProductsList,
  upsertVendorProfileRecord,
  settleVendorPayoutRecord,
} from '@/lib/marketplaceStore';

export async function GET() {
  const rbac = await requireRole(['super_admin']);
  if (!rbac.authorized || !rbac.user) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
  }

  const vendors = getVendorProfilesList().map((v) => ({
    ...v,
    earnings: getVendorEarningsSummary(v.userId),
    productCount: getVendorProductsList(v.userId).length,
  }));

  return NextResponse.json({ success: true, vendors });
}

export async function POST(request: NextRequest) {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const body = await request.json();

    if (body.action === 'settle_payout') {
      const amountPaise = Math.round(Number(body.amountRupees) * 100);
      const payout = settleVendorPayoutRecord(
        body.vendorId,
        amountPaise,
        body.reference || '',
        rbac.user.email
      );

      await logSecurityAudit({
        actorEmail: rbac.user.email,
        actorRole: rbac.user.role,
        action: 'ADMIN_VENDOR_PAYOUT_SETTLED',
        details: `Settled ₹${(amountPaise / 100).toFixed(0)} payout to seller '${body.vendorId}' (Ref: ${payout.reference}).`,
        status: 'success',
      });

      return NextResponse.json({ success: true, payout });
    }

    if (!body.userId) {
      return NextResponse.json({ success: false, error: 'Vendor userId is required' }, { status: 400 });
    }

    const updated = upsertVendorProfileRecord(body.userId, body.email || '', {
      kycStatus: body.kycStatus,
      commissionPercent: body.commissionPercent,
      autoApproveProducts: body.autoApproveProducts,
      storeName: body.storeName,
    });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'ADMIN_VENDOR_GOVERNANCE_UPDATED',
      details: `Updated seller "${updated.storeName}" (${updated.userId}): KYC=${updated.kycStatus}, Commission=${updated.commissionPercent}%, AutoApprove=${updated.autoApproveProducts}.`,
      status: 'success',
    });

    return NextResponse.json({ success: true, vendor: updated });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to update vendor' },
      { status: 400 }
    );
  }
}
