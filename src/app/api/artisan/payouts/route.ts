import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/rbac';
import { getVendorEarningsSummary } from '@/lib/marketplaceStore';

export async function GET() {
  const rbac = await requireRole(['artisan_vendor', 'super_admin']);
  if (!rbac.authorized || !rbac.user) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
  }

  const summary = getVendorEarningsSummary(rbac.user.id);
  return NextResponse.json({ success: true, summary });
}
