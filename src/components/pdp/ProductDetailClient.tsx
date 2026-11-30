'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { SeedProduct, SeedVariant } from '../../db/seed';
import { ProductGallery } from './ProductGallery';
import { ProductBuyBox } from './ProductBuyBox';
import { ProductAccordions } from './ProductAccordions';
import { MobileStickyBuyBar } from './MobileStickyBuyBar';
import { ProductReviewsSection } from './ProductReviewsSection';
import { ProductCard } from '../ui/ProductCard';

interface ProductDetailClientProps {
  product: SeedProduct;
  relatedProducts: SeedProduct[];
}

export function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const [selectedVariant, setSelectedVariant] = useState<SeedVariant>(product.variants[0]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Curate at least 4 luxury images for this product's gallery rail
  const galleryImages = useMemo(() => {
    const images: string[] = [];

    // 1. Current variant image
    if (selectedVariant.imageUrl) images.push(selectedVariant.imageUrl);
    // 2. Current variant secondary image
    if (selectedVariant.secondaryImageUrl) images.push(selectedVariant.secondaryImageUrl);

    // 3. Other variant images
    product.variants.forEach((v) => {
      if (v.imageUrl && !images.includes(v.imageUrl)) {
        images.push(v.imageUrl);
      }
      if (v.secondaryImageUrl && !images.includes(v.secondaryImageUrl)) {
        images.push(v.secondaryImageUrl);
      }
    });

    // 4. Fallback detail shots if fewer than 4 images
    const fallbackShots = [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=1200&q=85',
    ];

    let fallbackIdx = 0;
    while (images.length < 4 && fallbackIdx < fallbackShots.length) {
      if (!images.includes(fallbackShots[fallbackIdx])) {
        images.push(fallbackShots[fallbackIdx]);
      }
      fallbackIdx++;
    }

    return images;
  }, [product.variants, selectedVariant]);

  const handleVariantChange = (variant: SeedVariant) => {
    setSelectedVariant(variant);
    // Reset to the primary image for the new variant
    setActiveImageIndex(0);
  };

  React.useEffect(() => {
    try {
      // Record recently viewed product slug
      const rawSlugs = localStorage.getItem('wg_recently_viewed_slugs');
      const slugs: string[] = rawSlugs ? JSON.parse(rawSlugs) : [];
      const updatedSlugs = [
        product.slug,
        ...slugs.filter((s) => s !== product.slug && s !== product.id),
      ].slice(0, 10);
      localStorage.setItem('wg_recently_viewed_slugs', JSON.stringify(updatedSlugs));

      // Record viewed category affinity
      const rawCats = localStorage.getItem('wg_viewed_categories');
      const cats: string[] = rawCats ? JSON.parse(rawCats) : [];
      const updatedCats = [
        product.categorySlug,
        ...cats.filter((c) => c !== product.categorySlug),
      ].slice(0, 5);
      localStorage.setItem('wg_viewed_categories', JSON.stringify(updatedCats));
    } catch {
      // Ignore in SSR or private mode
    }
  }, [product.slug, product.id, product.categorySlug]);

  return (
    <div className="min-h-screen bg-sand dark:bg-obsidian text-stone-900 dark:text-stone-100 pb-24">
      {/* Editorial Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <nav className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 font-medium">
          <Link href="/" className="hover:text-sage transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          <Link href="/collections" className="hover:text-sage transition-colors">
            Collections
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          <Link
            href={`/collections/${product.categorySlug}`}
            className="hover:text-sage transition-colors"
          >
            {product.categoryName}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          <span className="text-stone-900 dark:text-stone-200 font-normal truncate max-w-[200px] sm:max-w-none">
            {product.title}
          </span>
        </nav>
      </div>

      {/* Main Dual-Column PDP Container (PROD-01) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
          {/* Left Column: 4-Thumbnail Gallery Rail + Hover Zoom (PROD-01) */}
          <div className="lg:col-span-7">
            <ProductGallery
              title={product.title}
              images={galleryImages}
              badge={product.badge}
              terroirOrigin={product.terroirOrigin}
              activeImageIndex={activeImageIndex}
              onImageSelect={(idx) => setActiveImageIndex(idx)}
            />
          </div>

          {/* Right Column: Sticky Buy Box & Sensorial Transparency Accordions (PROD-01, PROD-02, PROD-03, PROD-04) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
            <ProductBuyBox
              product={product}
              selectedVariant={selectedVariant}
              onVariantChange={handleVariantChange}
              onColorSelect={() => setActiveImageIndex(0)}
            />

            {/* Sensorial Transparency Accordions (PROD-03) */}
            <div className="pt-2">
              <ProductAccordions
                fabricDetails={product.fabricDetails}
                terroirOrigin={product.terroirOrigin}
                modelMeasurements={product.modelMeasurements}
                careGuide={product.careGuide}
                categorySlug={product.categorySlug}
              />
            </div>
          </div>
        </div>

        {/* Product Ratings, Reviews & Customer Photos */}
        <ProductReviewsSection
          productId={product.id}
          productSlug={product.slug}
          productTitle={product.title}
        />

        {/* Similar Styles: Curated Recommendations */}
        {relatedProducts.length > 0 && (
          <section className="mt-24 pt-16 border-t border-stone-200/80 dark:border-stone-800">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs uppercase tracking-widest font-semibold text-sage dark:text-sage-light">
                  Similar Styles
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-50 font-normal mt-1">
                  You May Also Like
                </h2>
              </div>
              <Link
                href={`/collections/${product.categorySlug}`}
                className="text-xs font-semibold uppercase tracking-wider text-sage dark:text-sage-light hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
              >
                <span>Explore all {product.categoryName}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Sticky Buy Bar (PROD-05) */}
      <MobileStickyBuyBar
        productId={product.id}
        slug={product.slug}
        title={product.title}
        selectedVariant={selectedVariant}
        targetButtonId="pdp-add-to-bag"
      />
    </div>
  );
}
