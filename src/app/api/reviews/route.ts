import { NextRequest, NextResponse } from 'next/server';
import {
  getProductReviewsList,
  getProductReviewStats,
  addProductReview,
} from '@/lib/marketplaceStore';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { getCurrentUser } from '@/lib/auth';
import { logSecurityAudit } from '@/lib/rbac';
import { sanitizeText, sanitizeMultiline } from '@/lib/sanitizer';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const productId = sanitizeText(searchParams.get('productId') || '', 100);

  if (!productId) {
    return NextResponse.json(
      { success: false, error: 'Product ID or slug is required.' },
      { status: 400 }
    );
  }

  const reviews = getProductReviewsList(productId);
  const stats = getProductReviewStats(productId);

  return NextResponse.json({
    success: true,
    reviews,
    stats,
  });
}

export async function POST(request: NextRequest) {
  // Rate limiting protection
  const rateCheck = await checkRateLimit(request, RateLimiters.checkout);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  try {
    const body = await request.json();
    const {
      productId,
      productSlug,
      customerName,
      customerCity,
      rating,
      headline,
      comment,
      fitFeedback,
      images,
    } = body;

    if (!productId || !headline || !comment || !rating) {
      return NextResponse.json(
        { success: false, error: 'Please provide rating, headline, and detailed feedback.' },
        { status: 400 }
      );
    }

    const numRating = Number(rating);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating must be an integer between 1 and 5.' },
        { status: 400 }
      );
    }

    const currentUser = await getCurrentUser();
    const finalName = currentUser?.name || customerName || 'Verified Patron';

    const newReview = addProductReview({
      productId: sanitizeText(productId, 100),
      productSlug: productSlug ? sanitizeText(productSlug, 100) : undefined,
      customerName: finalName,
      customerCity: customerCity ? sanitizeText(customerCity, 60) : 'Bengaluru, KA',
      rating: numRating,
      headline: sanitizeText(headline, 120),
      comment: sanitizeMultiline(comment, 2000),
      fitFeedback: fitFeedback || 'True to size',
      verifiedPurchase: Boolean(currentUser),
      images: Array.isArray(images) ? images : [],
    });

    await logSecurityAudit({
      actorEmail: currentUser?.email || 'guest@wondersgirl.com',
      actorRole: currentUser?.role || 'guest',
      action: 'PRODUCT_REVIEW_SUBMITTED',
      details: `Submitted ${numRating}-star review for product ${productId}`,
      status: 'success',
    });

    const stats = getProductReviewStats(productId);

    return NextResponse.json({
      success: true,
      review: newReview,
      stats,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message || 'Failed to submit review.' },
      { status: 500 }
    );
  }
}
