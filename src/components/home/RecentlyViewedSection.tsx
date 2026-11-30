'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { History, X } from 'lucide-react';
import { SeedProduct } from '@/db/seed';
import { ProductCard } from '../ui/ProductCard';

interface RecentlyViewedSectionProps {
  allProducts: SeedProduct[];
}

export function RecentlyViewedSection({ allProducts }: RecentlyViewedSectionProps) {
  const [recentProducts, setRecentProducts] = useState<SeedProduct[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem('wg_recently_viewed_slugs');
      if (raw) {
        const slugs: string[] = JSON.parse(raw);
        if (Array.isArray(slugs) && slugs.length > 0) {
          const matched = slugs
            .map((slug) => allProducts.find((p) => p.slug === slug || p.id === slug))
            .filter((p): p is SeedProduct => Boolean(p));

          setRecentProducts(matched.slice(0, 4));
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [allProducts]);

  const handleClear = () => {
    try {
      localStorage.removeItem('wg_recently_viewed_slugs');
      setRecentProducts([]);
    } catch {
      // Ignore
    }
  };

  if (!mounted || recentProducts.length === 0) {
    return null;
  }

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[var(--wg-border-subtle)]">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[var(--wg-text-muted)] font-medium mb-1">
            <History className="w-3.5 h-3.5" />
            <span>Browsing History</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-4xl text-[var(--wg-text-primary)] font-normal">
            Recently Viewed
          </h2>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="text-xs text-[var(--wg-text-muted)] hover:text-rose-500 transition-colors flex items-center gap-1 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>Clear History</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {recentProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
