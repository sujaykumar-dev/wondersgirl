import { NextRequest, NextResponse } from 'next/server';
import { reserveInventory, ReservationItem } from '@/lib/inventoryReservation';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const items: ReservationItem[] = body.items || [];

    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cannot reserve empty cart items' },
        { status: 400 }
      );
    }

    const result = await reserveInventory(items);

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
