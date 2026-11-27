import { NextRequest, NextResponse } from 'next/server';
import { verifyMagicToken, findOrCreateUser, setSessionCookie } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.redirect(new URL('/account/login?error=missing_token', req.url));
  }

  const email = await verifyMagicToken(token);
  if (!email) {
    return NextResponse.redirect(new URL('/account/login?error=expired_token', req.url));
  }

  const user = await findOrCreateUser(email);
  await setSessionCookie(user);

  return NextResponse.redirect(new URL('/account', req.url));
}
