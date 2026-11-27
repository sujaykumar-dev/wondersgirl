'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, ArrowRight, Trash2, Sparkles } from 'lucide-react';
import { useWishlistStore } from '@/lib/wishlistStore';
import { ProductCard } from '@/components/ui/ProductCard';

export default function WishlistPage() {
  const [mounted, setMounted] = useState(false);
  const { items, clearWishlist } = useWishlistStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[var(--wg-bg-subtle)]" />
          <div className="w-48 h-6 rounded-lg bg-[var(--wg-bg-subtle)]" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-8 mb-10 border-b border-[var(--wg-border-subtle)] gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Personal Sanctuary</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[var(--wg-text-primary)]">
            Saved Creations
          </h1>
          <p className="mt-2 text-sm text-[var(--wg-text-secondary)]">
            {items.length === 0
              ? 'Your saved capsule is currently empty.'
              : `You have thoughtfully saved ${items.length} ${items.length === 1 ? 'creation' : 'creations'}.`}
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl border border-[var(--wg-border-subtle)] bg-[var(--wg-bg-surface)] text-xs font-semibold text-[var(--wg-text-secondary)] hover:text-red-500 hover:border-red-200 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Wishlist</span>
          </button>
        )}
      </div>

      {/* Content Grid or Empty State */}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] p-8 max-w-xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-full bg-[var(--wg-bg-subtle)] text-[var(--wg-accent-clay)] flex items-center justify-center mx-auto">
            <Heart className="w-7 h-7" />
          </div>
          <h3 className="font-serif text-2xl text-[var(--wg-text-primary)] font-normal">
            Your Wishlist is Empty
          </h3>
          <p className="text-sm text-[var(--wg-text-secondary)] leading-relaxed">
            As you explore our organic peace silks and conscious knitwear, click the heart icon on any piece to curate your personal seasonal sanctuary.
          </p>
          <div className="pt-2">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[var(--wg-accent-sage)] text-white text-sm font-medium hover:bg-[var(--wg-accent-sage-hover)] transition-all shadow-sm"
            >
              <span>Explore All Collections</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
