import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { gateway = 'stripe', totals } = body;

    const totalCents = totals?.totalCents || 0;
    if (totalCents <= 0) {
      return NextResponse.json(
        { success: false, error: 'Total amount must be greater than zero' },
        { status: 400 }
      );
    }

    if (gateway === 'stripe') {
      // Mock / Real Stripe PaymentIntent initialization
      const clientSecret = `pi_test_${Date.now()}_secret_${Math.random().toString(36).substring(2, 10)}`;
      return NextResponse.json({
        success: true,
        gateway: 'stripe',
        clientSecret,
        currency: 'usd',
        amountCents: totalCents,
      });
    } else if (gateway === 'razorpay') {
      // Mock / Real Razorpay Order initialization
      const razorpayOrderId = `order_rzp_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      return NextResponse.json({
        success: true,
        gateway: 'razorpay',
        razorpayOrderId,
        currency: 'INR',
        amountCents: totalCents * 83, // Converted to INR paise or equivalent
      });
    }

    return NextResponse.json({ success: false, error: 'Unsupported payment gateway' }, { status: 400 });
  } catch (error) {
    console.error('[Create Intent API Error]', error);
    return NextResponse.json({ success: false, error: 'Payment intent creation failed' }, { status: 500 });
  }
}
