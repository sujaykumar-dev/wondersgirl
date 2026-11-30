'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Flame, ArrowRight, Sparkles, Filter } from 'lucide-react';
import { SeedProduct } from '@/db/seed';
import { ProductCard } from '../ui/ProductCard';

interface HotPicksSectionProps {
  products: SeedProduct[];
}

const TABS = [
  { id: 'all', label: '🔥 All Hot Picks' },
  { id: 'silk', label: 'Pure Silk' },
  { id: 'knitwear', label: 'Soft Knitwear' },
  { id: 'apothecary', label: 'Organic Skincare' },
  { id: 'home', label: 'Home & Living' },
];

export function HotPicksSection({ products }: HotPicksSectionProps) {
  const [activeTab, setActiveTab] = useState('all');

  const filteredProducts =
    activeTab === 'all'
      ? products
      : products.filter((p) => p.categorySlug === activeTab);

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold tracking-wider uppercase mb-2 border border-rose-500/20">
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>Trending in India · High Demand</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[var(--wg-text-primary)]">
            Today&apos;s Hot Picks
          </h2>
          <p className="text-sm text-[var(--wg-text-secondary)] mt-2 max-w-xl leading-relaxed">
            Fast-moving 100% natural fabric silhouettes and clean beauty bestsellers loved by our patrons across Bangalore, Mumbai, Delhi, and beyond.
          </p>
        </div>

        <Link
          href={`/collections/${activeTab === 'all' ? 'all' : activeTab}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--wg-accent-sage)] hover:underline group shrink-0"
        >
          <span>View All {activeTab !== 'all' ? TABS.find((t) => t.id === activeTab)?.label : 'Picks'}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[var(--wg-accent-sage)] text-white shadow-sm'
                  : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)] hover:bg-[var(--wg-border-subtle)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {filteredProducts.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-[var(--wg-bg-surface)] rounded-3xl border border-[var(--wg-border-subtle)] p-8">
          <p className="text-sm text-[var(--wg-text-secondary)]">
            New curated drops arriving soon for this collection.
          </p>
          <button
            onClick={() => setActiveTab('all')}
            className="mt-3 text-xs font-semibold text-[var(--wg-accent-sage)] underline cursor-pointer"
          >
            Show All Hot Picks
          </button>
        </div>
      )}
    </section>
  );
}
