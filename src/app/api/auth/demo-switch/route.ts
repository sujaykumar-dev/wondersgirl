import { NextRequest, NextResponse } from 'next/server';
import { findOrCreateUser, setSessionCookie, clearSessionCookie } from '@/lib/auth';
import { logSecurityAudit } from '@/lib/rbac';

export async function POST(request: NextRequest) {
  try {
    const { role } = await request.json();

    if (role === 'guest') {
      await clearSessionCookie();
      return NextResponse.json({ success: true, message: 'Switched to guest session' });
    }

    let targetEmail = 'patron.clara@sanctuary.com';
    let targetName = 'Clara de Vaugirard';

    if (role === 'super_admin') {
      targetEmail = 'admin@wondersgirl.com';
      targetName = 'Eleanor Vance (Head of Atelier)';
    } else if (role === 'artisan_vendor') {
      targetEmail = 'artisan.elise@provencesilk.com';
      targetName = 'Élise Laurent (Provence Silk Loom)';
    }

    const user = await findOrCreateUser(targetEmail, targetName);
    await setSessionCookie(user);

    await logSecurityAudit({
      actorEmail: user.email,
      actorRole: user.role,
      action: 'DEMO_ROLE_SWITCH_SUCCESS',
      details: `Active user context switched to ${user.role} (${user.email})`,
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      user,
      message: `Authenticated as ${user.name} (${user.role})`,
    });
  } catch (error) {
    console.error('[Demo Switch Error]', error);
    return NextResponse.json({ success: false, error: 'Failed to switch demo role' }, { status: 500 });
  }
}
