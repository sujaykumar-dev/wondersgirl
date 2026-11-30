import { NextRequest, NextResponse } from 'next/server';
import { voteReviewHelpful } from '@/lib/marketplaceStore';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { sanitizeText } from '@/lib/sanitizer';

export async function POST(request: NextRequest) {
  const rateCheck = await checkRateLimit(request, RateLimiters.generalApi);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  try {
    const body = await request.json();
    const reviewId = sanitizeText(body.reviewId || '', 100);

    if (!reviewId) {
      return NextResponse.json(
        { success: false, error: 'Review ID is required.' },
        { status: 400 }
      );
    }

    const ok = voteReviewHelpful(reviewId);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: 'Review not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message || 'Failed to vote.' },
      { status: 500 }
    );
  }
}
