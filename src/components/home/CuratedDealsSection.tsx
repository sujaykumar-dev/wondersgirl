'use client';

import React from 'react';
import Link from 'next/link';
import { Tag, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { SeedProduct } from '@/db/seed';
import { ProductCard } from '../ui/ProductCard';

interface CuratedDealsSectionProps {
  products: SeedProduct[];
}

export function CuratedDealsSection({ products }: CuratedDealsSectionProps) {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[var(--wg-border-subtle)]">
      {/* Promotional Callout Banner */}
      <div className="mb-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-500/10 via-[var(--wg-bg-subtle)] to-emerald-500/10 border border-amber-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase font-semibold text-amber-700 dark:text-amber-400 tracking-wider">
            <Tag className="w-3.5 h-3.5" />
            <span>Festive &amp; Welcome Savings</span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl text-[var(--wg-text-primary)] font-normal">
            Everyday Natural Luxury Under ₹2,999
          </h3>
          <p className="text-xs sm:text-sm text-[var(--wg-text-secondary)] font-sans">
            Use coupon <strong className="font-mono text-[var(--wg-text-primary)] bg-[var(--wg-bg-surface)] px-2 py-0.5 rounded-md border border-[var(--wg-border-subtle)]">WELCOME10</strong> at checkout for 10% off • Free Delivery across India
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>COD Available</span>
          </span>
          <Link
            href="/collections/all"
            className="px-6 py-3 rounded-full bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-all shadow-sm flex items-center gap-2"
          >
            <span>Explore Steals</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
