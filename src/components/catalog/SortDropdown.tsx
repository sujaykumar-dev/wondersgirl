'use client';

import React from 'react';
import { ArrowDownUp } from 'lucide-react';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

interface SortDropdownProps {
  sortBy: SortOption;
  onChange: (sort: SortOption) => void;
  className?: string;
}

export function SortDropdown({ sortBy, onChange, className = '' }: SortDropdownProps) {
  return (
    <div className={`relative inline-flex items-center gap-2 ${className}`}>
      <ArrowDownUp className="w-4 h-4 text-[var(--wg-accent-sage)] pointer-events-none" />
      <span className="text-xs uppercase font-bold tracking-wider text-[var(--wg-text-muted)] hidden sm:inline">
        Sort By:
      </span>
      <select
        value={sortBy}
        onChange={(e) => onChange(e.target.value as SortOption)}
        className="px-3.5 py-1.5 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-[var(--wg-text-primary)] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[var(--wg-accent-sage)] cursor-pointer"
        aria-label="Sort collection products"
      >
        <option value="featured">Featured Harvest</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="newest">Newest Harvest</option>
      </select>
    </div>
  );
}
