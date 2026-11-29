import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import {
  getCustomerAddressesList,
  saveCustomerAddressRecord,
  deleteCustomerAddressRecord,
} from '@/lib/marketplaceStore';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { sanitizeText, sanitizeMultiline, isValidIndianPhone, isValidIndianPinCode } from '@/lib/sanitizer';

export async function GET(request: NextRequest) {
  const rateCheck = await checkRateLimit(request, RateLimiters.generalApi);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    addresses: getCustomerAddressesList(user.email),
  });
}

export async function POST(request: NextRequest) {
  try {
    const rateCheck = await checkRateLimit(request, RateLimiters.generalApi);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    if (!body.fullName || !body.phone || !body.addressLine1 || !body.city || !body.postalCode) {
      return NextResponse.json(
        { success: false, error: 'Name, phone, street address, city, and pincode are required.' },
        { status: 400 }
      );
    }

    const cleanFullName = sanitizeText(body.fullName, 100);
    const cleanPhone = sanitizeText(body.phone, 20);
    const cleanAddressLine1 = sanitizeMultiline(body.addressLine1, 255);
    const cleanLandmark = body.landmark ? sanitizeText(body.landmark, 100) : '';
    const cleanCity = sanitizeText(body.city, 100);
    const cleanState = body.state ? sanitizeText(body.state, 100) : 'Karnataka';
    const cleanPostalCode = sanitizeText(body.postalCode, 20);

    const saved = saveCustomerAddressRecord(user.email, {
      fullName: cleanFullName,
      phone: cleanPhone,
      addressLine1: cleanAddressLine1,
      landmark: cleanLandmark,
      city: cleanCity,
      state: cleanState,
      postalCode: cleanPostalCode,
      isDefault: Boolean(body.isDefault),
    });

    return NextResponse.json({ success: true, address: saved });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to save address' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const rateCheck = await checkRateLimit(request, RateLimiters.generalApi);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'Address ID is required' }, { status: 400 });
  }

  const cleanId = sanitizeText(id, 64);
  deleteCustomerAddressRecord(user.email, cleanId);
  return NextResponse.json({ success: true });
}
