import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import { getAllUsersList, updateUserGovernanceRecord } from '@/lib/marketplaceStore';

export async function GET() {
  const rbac = await requireRole(['super_admin']);
  if (!rbac.authorized || !rbac.user) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
  }

  return NextResponse.json({ success: true, users: getAllUsersList() });
}

export async function POST(request: NextRequest) {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const body = await request.json();
    const { userIdOrEmail, role, isSuspended, loyaltyPoints } = body;

    if (!userIdOrEmail) {
      return NextResponse.json({ success: false, error: 'User ID or email is required' }, { status: 400 });
    }

    // Prevent self-demotion/self-lockout safety guard
    if (
      (userIdOrEmail === rbac.user.id || userIdOrEmail.toLowerCase() === rbac.user.email.toLowerCase()) &&
      (isSuspended === true || (role && role !== 'super_admin'))
    ) {
      return NextResponse.json(
        { success: false, error: 'Safety Guard: You cannot demote or suspend your own active Super Admin account.' },
        { status: 400 }
      );
    }

    const updated = updateUserGovernanceRecord(userIdOrEmail, {
      role,
      isSuspended,
      loyaltyPoints,
    });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'ADMIN_USER_GOVERNANCE_UPDATED',
      details: `Updated user ${updated.email}: role=${updated.role}, suspended=${updated.isSuspended}, points=${updated.loyaltyPoints}.`,
      status: 'success',
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to update user' },
      { status: 400 }
    );
  }
}
