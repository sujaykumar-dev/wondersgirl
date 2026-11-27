import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { SeedProduct } from '@/db/seed';
import { ProductCard } from '../ui/ProductCard';

interface HarvestShowcaseProps {
  products: SeedProduct[];
}

export function HarvestShowcase({ products }: HarvestShowcaseProps) {
  return (
    <section className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Curated Sanctuary Harvest</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[var(--wg-text-primary)]">
            Conscious Living Essentials
          </h2>
          <p className="text-sm text-[var(--wg-text-secondary)] mt-2 max-w-lg leading-relaxed">
            Limited harvest batches crafted from organic Ahimsa peace silks, cruelty-free alpaca knits, and cold-steeped solar apothecary.
          </p>
        </div>

        <Link
          href="/collections/harvest"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--wg-accent-sage)] hover:underline group"
        >
          <span>Explore Complete Collection</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Responsive 4-Column Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
