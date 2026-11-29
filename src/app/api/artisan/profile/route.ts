import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import { getVendorProfileByUserId, upsertVendorProfileRecord } from '@/lib/marketplaceStore';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { sanitizeText, sanitizeMultiline } from '@/lib/sanitizer';

export async function GET(request: NextRequest) {
  const rateCheck = await checkRateLimit(request, RateLimiters.artisan);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  const rbac = await requireRole(['artisan_vendor', 'super_admin']);
  if (!rbac.authorized || !rbac.user) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
  }

  const profile =
    getVendorProfileByUserId(rbac.user.id) ||
    upsertVendorProfileRecord(rbac.user.id, rbac.user.email, {
      storeName: `${rbac.user.name} Boutique`,
    });

  return NextResponse.json({ success: true, profile });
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
    // Strictly whitelist & sanitize editable business fields
    const updated = upsertVendorProfileRecord(rbac.user.id, rbac.user.email, {
      storeName: body.storeName ? sanitizeText(body.storeName, 100) : undefined,
      gstin: body.gstin ? sanitizeText(body.gstin, 20).toUpperCase() : undefined,
      pickupAddress: body.pickupAddress ? sanitizeMultiline(body.pickupAddress, 255) : undefined,
      payoutDetails: body.payoutDetails ? sanitizeMultiline(body.payoutDetails, 255) : undefined,
    });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'SELLER_PROFILE_UPDATED',
      details: `Updated store KYC/payout profile for "${updated.storeName}".`,
      status: 'success',
    });

    return NextResponse.json({ success: true, profile: updated });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to update store profile' },
      { status: 400 }
    );
  }
}
