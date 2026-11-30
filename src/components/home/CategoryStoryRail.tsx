'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Sparkles, ArrowRight } from 'lucide-react';

interface CategoryPill {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  imageUrl: string;
  productCount: number;
}

interface CategoryStoryRailProps {
  categories: CategoryPill[];
}

export function CategoryStoryRail({ categories }: CategoryStoryRailProps) {
  return (
    <section className="w-full py-8 sm:py-10 border-b border-[var(--wg-border-subtle)] bg-[var(--wg-bg-page)]/50 backdrop-blur-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--wg-accent-clay)] animate-pulse" />
            <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[var(--wg-text-primary)]">
              Shop by Craft &amp; Category
            </h3>
          </div>
          <Link
            href="/collections/capsules"
            className="text-[11px] sm:text-xs font-medium text-[var(--wg-accent-sage)] hover:underline inline-flex items-center gap-1 group"
          >
            <span>Explore All</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Horizontal Scrollable Rail */}
        <div className="flex items-center gap-4 sm:gap-8 overflow-x-auto pb-3 pt-1 scrollbar-none no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className="group flex flex-col items-center shrink-0 w-20 sm:w-28 text-center transition-transform hover:-translate-y-1 duration-200"
            >
              {/* Circular Avatar with Gradient Ring */}
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full p-[2px] bg-gradient-to-tr from-[var(--wg-accent-clay)] via-[var(--wg-accent-sage)] to-[var(--wg-accent-ochre)] shadow-sm group-hover:shadow-md transition-all">
                <div className="w-full h-full rounded-full overflow-hidden bg-[var(--wg-bg-subtle)] relative p-[2px]">
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    className="object-cover rounded-full group-hover:scale-110 transition-transform duration-500"
                    sizes="80px"
                  />
                </div>
              </div>

              {/* Title & Count */}
              <span className="mt-2 text-xs font-medium text-[var(--wg-text-primary)] group-hover:text-[var(--wg-accent-sage)] transition-colors truncate max-w-full">
                {cat.shortName}
              </span>
              <span className="text-[10px] text-[var(--wg-text-muted)] font-mono">
                {cat.productCount} {cat.productCount === 1 ? 'item' : 'items'}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
