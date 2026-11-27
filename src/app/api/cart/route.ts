import { NextRequest, NextResponse } from 'next/server';
import { getCache, setCache } from '@/lib/redis';
import { CartItem } from '@/lib/cartStore';

const CART_TTL_SECONDS = 7 * 24 * 3600; // 7 days

export async function GET(request: NextRequest) {
  const sessionId = request.cookies.get('wg_session_id')?.value;
  if (!sessionId) {
    return NextResponse.json({ items: [] });
  }

  const cachedCart = await getCache<CartItem[]>(`wg:cart:${sessionId}`);
  return NextResponse.json({ items: cachedCart || [] });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const items: CartItem[] = body.items || [];

    let sessionId = request.cookies.get('wg_session_id')?.value;
    const isNewSession = !sessionId;

    if (!sessionId) {
      sessionId = `wg_sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    }

    await setCache(`wg:cart:${sessionId}`, items, CART_TTL_SECONDS);

    const response = NextResponse.json({ success: true, count: items.length });
    if (isNewSession) {
      response.cookies.set('wg_session_id', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: CART_TTL_SECONDS,
        path: '/',
      });
    }

    return response;
  } catch (error) {
    console.error('[Cart API Error]', error);
    return NextResponse.json({ success: false, error: 'Failed to sync cart' }, { status: 500 });
  }
}
