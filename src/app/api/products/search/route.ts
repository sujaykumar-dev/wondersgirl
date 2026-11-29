import { NextRequest, NextResponse } from 'next/server';
import { getApprovedStorefrontProducts } from '@/lib/marketplaceStore';
import { sanitizeText } from '@/lib/sanitizer';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = sanitizeText(searchParams.get('q') || '', 100).toLowerCase().trim();

  const allProducts = getApprovedStorefrontProducts();

  if (!q) {
    // Return top 6 featured products when query is empty
    const featured = allProducts.filter((p) => p.isFeatured).slice(0, 6);
    return NextResponse.json({
      success: true,
      products: featured.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        categoryName: p.categoryName,
        categorySlug: p.categorySlug,
        priceCents: p.variants[0]?.priceCents || 0,
        imageUrl: p.variants[0]?.imageUrl || '',
      })),
    });
  }

  const matches = allProducts
    .filter((p) => {
      const titleMatch = p.title.toLowerCase().includes(q);
      const descMatch = p.description.toLowerCase().includes(q);
      const catMatch = p.categoryName.toLowerCase().includes(q);
      const colorMatch = p.variants.some((v) => v.colorName.toLowerCase().includes(q));
      return titleMatch || descMatch || catMatch || colorMatch;
    })
    .slice(0, 10);

  return NextResponse.json({
    success: true,
    query: q,
    count: matches.length,
    products: matches.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      categoryName: p.categoryName,
      categorySlug: p.categorySlug,
      priceCents: p.variants[0]?.priceCents || 0,
      imageUrl: p.variants[0]?.imageUrl || '',
    })),
  });
}
