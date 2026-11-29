import { NextRequest, NextResponse } from 'next/server';
import { getOrderRecordByIdOrNumber } from '@/lib/marketplaceStore';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { sanitizeText } from '@/lib/sanitizer';

export async function POST(request: NextRequest) {
  try {
    const rateCheck = await checkRateLimit(request, RateLimiters.auth);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const body = await request.json().catch(() => ({}));
    const rawOrderNumber = body.orderNumber;
    const rawContact = body.contact;

    if (!rawOrderNumber || typeof rawOrderNumber !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid Order Number (e.g. WG-2026-69371)' },
        { status: 400 }
      );
    }

    const cleanOrderNumber = sanitizeText(rawOrderNumber.trim().toUpperCase(), 50);
    const order = getOrderRecordByIdOrNumber(cleanOrderNumber);

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'No order found with this Order Number. Please check and try again.' },
        { status: 404 }
      );
    }

    // Optional verification if contact email/phone was provided
    if (rawContact && typeof rawContact === 'string') {
      const cleanContact = sanitizeText(rawContact.trim().toLowerCase(), 100);
      const emailMatches = order.customerEmail.toLowerCase().includes(cleanContact);
      const phoneMatches = order.customerPhone && order.customerPhone.includes(cleanContact);
      if (!emailMatches && !phoneMatches) {
        return NextResponse.json(
          { success: false, error: 'Contact details do not match the records for this order.' },
          { status: 401 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        customerName: order.customerName,
        createdAt: order.createdAt,
        totalCents: order.totalCents,
        courierName: order.courierName || 'Delhivery Express Air',
        trackingNumber: order.trackingNumber || 'DEL-IN-8492048',
        shippingAddress: {
          city: order.shippingAddress.city,
          state: order.shippingAddress.state,
          postalCode: order.shippingAddress.postalCode,
        },
        items: order.items.map((i) => ({
          title: i.title,
          size: i.size,
          colorName: i.colorName,
          quantity: i.quantity,
          unitPriceCents: i.unitPriceCents,
          imageUrl: i.imageUrl,
          itemStatus: i.itemStatus,
        })),
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to look up order status.' },
      { status: 500 }
    );
  }
}
