import { NextRequest, NextResponse } from 'next/server';
import { searchProductsHybrid } from '@/lib/vectorSearch';
import { sanitizeText } from '@/lib/sanitizer';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = sanitizeText(searchParams.get('q') || '', 100);

  const searchResult = searchProductsHybrid(q);

  const formatProduct = (p: any, matchReason?: string, similarity?: number) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    categoryName: p.categoryName,
    categorySlug: p.categorySlug,
    priceCents: p.variants[0]?.priceCents || 0,
    imageUrl: p.variants[0]?.imageUrl || '',
    badge: p.badge,
    terroirOrigin: p.terroirOrigin,
    matchReason,
    similarity,
  });

  const exactProducts = searchResult.exactMatches.map((item) =>
    formatProduct(item.product, item.matchReason)
  );

  const similarProducts = searchResult.recommendedSimilar.map((item) =>
    formatProduct(item.product, item.matchReason, item.similarity)
  );

  return NextResponse.json({
    success: true,
    query: searchResult.query,
    count: exactProducts.length,
    products: exactProducts,
    recommendedSimilar: similarProducts,
    isVectorRecommended: searchResult.isVectorRecommended,
  });
}
