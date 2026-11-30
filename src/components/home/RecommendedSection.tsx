'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight, Compass, HeartHandshake } from 'lucide-react';
import { SeedProduct } from '@/db/seed';
import { ProductCard } from '../ui/ProductCard';
import { useWishlistStore } from '@/lib/wishlistStore';

interface RecommendedSectionProps {
  allProducts: SeedProduct[];
}

export function RecommendedSection({ allProducts }: RecommendedSectionProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'affinity' | 'under3k' | 'silk'>('all');
  const [hasAffinity, setHasAffinity] = useState(false);
  const [affinityCategory, setAffinityCategory] = useState<string | null>(null);
  const wishlistItems = useWishlistStore((state) => state.items);

  useEffect(() => {
    try {
      const storedCategories = localStorage.getItem('wg_viewed_categories');
      if (storedCategories) {
        const parsed = JSON.parse(storedCategories);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAffinityCategory(parsed[0]);
          setHasAffinity(true);
          return;
        }
      }

      if (wishlistItems.length > 0) {
        setAffinityCategory(wishlistItems[0].categorySlug);
        setHasAffinity(true);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [wishlistItems]);

  // Compute recommended items
  let recommended = [...allProducts];

  if (filterMode === 'affinity' && affinityCategory) {
    recommended = recommended.filter((p) => p.categorySlug === affinityCategory);
  } else if (filterMode === 'under3k') {
    recommended = recommended.filter((p) => {
      const minPrice = Math.min(...p.variants.map((v) => v.priceCents));
      return minPrice <= 300000;
    });
  } else if (filterMode === 'silk') {
    recommended = recommended.filter((p) => p.categorySlug === 'silk');
  } else if (hasAffinity && affinityCategory) {
    // Sort products matching affinity first, followed by others
    recommended.sort((a, b) => {
      const aMatches = a.categorySlug === affinityCategory ? 1 : 0;
      const bMatches = b.categorySlug === affinityCategory ? 1 : 0;
      return bMatches - aMatches;
    });
  }

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[var(--wg-border-subtle)]">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold tracking-wider uppercase mb-2 border border-amber-500/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{hasAffinity ? 'Curated to Your Style' : 'Personalized Recommendations'}</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[var(--wg-text-primary)]">
            Recommended For You
          </h2>
          <p className="text-sm text-[var(--wg-text-secondary)] mt-2 max-w-xl leading-relaxed">
            {hasAffinity
              ? 'Handpicked styles aligned with your browsing preferences, favorite fabrics, and seasonal essentials.'
              : 'Our master artisans’ top recommendations for daily effortless elegance and mindful living.'}
          </p>
        </div>

        {/* Discovery Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              filterMode === 'all'
                ? 'bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)]'
                : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)]'
            }`}
          >
            All Curations
          </button>
          {hasAffinity && (
            <button
              type="button"
              onClick={() => setFilterMode('affinity')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                filterMode === 'affinity'
                  ? 'bg-[var(--wg-accent-sage)] text-white'
                  : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)]'
              }`}
            >
              <HeartHandshake className="w-3 h-3" />
              <span>For Your Taste</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setFilterMode('silk')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              filterMode === 'silk'
                ? 'bg-[var(--wg-accent-sage)] text-white'
                : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)]'
            }`}
          >
            Pure Silk Edit
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('under3k')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              filterMode === 'under3k'
                ? 'bg-[var(--wg-accent-sage)] text-white'
                : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)]'
            }`}
          >
            Under ₹3,000
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {recommended.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
