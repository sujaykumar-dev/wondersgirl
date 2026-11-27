import { NextRequest, NextResponse } from 'next/server';
import { findOrCreateUser, setSessionCookie } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get('email') || 'patron.clara@sanctuary.com';
  const name = searchParams.get('name') || 'Clara de Vaugirard';

  // For instant smooth Google authentication in development & preview:
  const user = await findOrCreateUser(email, name);
  await setSessionCookie(user);

  return NextResponse.redirect(new URL('/account', req.url));
}
