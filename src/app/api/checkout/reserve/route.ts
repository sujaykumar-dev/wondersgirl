import { NextRequest, NextResponse } from 'next/server';
import { reserveInventory, ReservationItem } from '@/lib/inventoryReservation';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { sanitizeText } from '@/lib/sanitizer';

export async function POST(request: NextRequest) {
  try {
    // 1. Rate Limiting Protection (OWASP A04) - Prevents Inventory Reservation DoS attacks
    const rateCheck = await checkRateLimit(request, RateLimiters.checkout);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const body = await request.json().catch(() => ({}));
    const rawItems = body.items;

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cannot reserve empty cart items' },
        { status: 400 }
      );
    }

    if (rawItems.length > 25) {
      return NextResponse.json(
        { success: false, error: 'Too many items in single reservation (max 25)' },
        { status: 400 }
      );
    }

    // Validate and sanitize reservation items
    const cleanItems: ReservationItem[] = [];
    for (const item of rawItems) {
      if (!item || typeof item.variantId !== 'string') {
        return NextResponse.json(
          { success: false, error: 'Invalid reservation item format' },
          { status: 400 }
        );
      }
      const qty = Math.max(1, Math.min(10, Math.floor(Number(item.quantity) || 1)));
      cleanItems.push({
        variantId: sanitizeText(item.variantId, 64),
        variantSku: sanitizeText(item.variantSku || item.variantId, 64),
        quantity: qty,
      });
    }

    const result = await reserveInventory(cleanItems);

    if (result.success) {
      return NextResponse.json(result, { status: 200 });
    } else {
      return NextResponse.json(result, { status: 409 }); // Conflict / Insufficient stock
    }
  } catch (error) {
    console.error('[Reservation API Error]', error);
    return NextResponse.json(
      { success: false, error: 'Internal inventory reservation error' },
      { status: 500 }
    );
  }
}
