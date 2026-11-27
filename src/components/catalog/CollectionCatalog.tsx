'use client';

import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, Sparkles } from 'lucide-react';
import { SeedProduct } from '@/db/seed';
import { ProductCard } from '../ui/ProductCard';
import { DensitySwitcher, GridDensity } from './DensitySwitcher';
import { SortDropdown, SortOption } from './SortDropdown';
import { FacetedFilterDrawer, FilterState } from './FacetedFilterDrawer';

interface CollectionCatalogProps {
  initialProducts: SeedProduct[];
  categoryTitle?: string;
  categoryDescription?: string;
  activeCategorySlug?: string;
}

export function CollectionCatalog({
  initialProducts,
  categoryTitle = 'All Sanctuary Creations',
  categoryDescription = 'Discover the complete botanical harvest. Organic peace silks, conscious Andean knitwear, and wild-crafted apothecary.',
  activeCategorySlug = 'all',
}: CollectionCatalogProps) {
  const [density, setDensity] = useState<GridDensity>(3);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    category: activeCategorySlug,
    color: '',
    size: '',
    inStockOnly: false,
  });

  // Filter and Sort in memory with instantaneous client response
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    if (filters.category && filters.category !== 'all') {
      result = result.filter((p) => p.categorySlug === filters.category);
    }

    if (filters.color) {
      result = result.filter((p) =>
        p.variants.some((v) =>
          v.colorName.toLowerCase().includes(filters.color.toLowerCase())
        )
      );
    }

    if (filters.size) {
      result = result.filter((p) =>
        p.variants.some((v) => v.size.toLowerCase() === filters.size.toLowerCase())
      );
    }

    if (filters.inStockOnly) {
      result = result.filter((p) =>
        p.variants.some((v) => v.quantityAvailable > 0)
      );
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.variants[0].priceCents - b.variants[0].priceCents);
        break;
      case 'price-desc':
        result.sort((a, b) => b.variants[0].priceCents - a.variants[0].priceCents);
        break;
      case 'newest':
      case 'featured':
      default:
        result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
        break;
    }

    return result;
  }, [initialProducts, filters, sortBy]);

  const activeFiltersCount =
    (filters.category !== activeCategorySlug && filters.category !== 'all' ? 1 : 0) +
    (filters.color ? 1 : 0) +
    (filters.size ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0);

  // Density grid class resolver
  const gridClasses = {
    2: 'grid grid-cols-1 sm:grid-cols-2 gap-8 lg:gap-12',
    3: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8',
    4: 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6',
  }[density];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      {/* Editorial Header */}
      <div className="mb-12 border-b border-[var(--wg-border-subtle)] pb-8">
        <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Curated Harvest 2026</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-6xl font-normal text-[var(--wg-text-primary)]">
          {categoryTitle}
        </h1>
        <p className="mt-3 text-base text-[var(--wg-text-secondary)] max-w-2xl leading-relaxed">
          {categoryDescription}
        </p>
      </div>

      {/* Control Bar: Filter Trigger, Product Count, Density Switcher, Sort Dropdown */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-4 px-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] mb-8 shadow-xs">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setFilterDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[var(--wg-bg-subtle)] hover:bg-[var(--wg-accent-sage)] hover:text-white transition-colors text-xs font-semibold text-[var(--wg-text-primary)]"
            aria-label="Open filter drawer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-[var(--wg-accent-clay)] text-white text-[10px] flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>

          <span className="text-xs text-[var(--wg-text-muted)] font-mono">
            Showing <strong className="text-[var(--wg-text-primary)]">{filteredProducts.length}</strong> creations
          </span>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <DensitySwitcher density={density} onChange={setDensity} />
          <SortDropdown sortBy={sortBy} onChange={setSortBy} />
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className={gridClasses}>
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] p-8">
          <h3 className="font-serif text-2xl text-[var(--wg-text-primary)] mb-2 font-normal">
            No creations match your selected filters
          </h3>
          <p className="text-sm text-[var(--wg-text-secondary)] max-w-md mx-auto mb-6">
            Try resetting your color, size, or availability filters to view the broader seasonal harvest.
          </p>
          <button
            type="button"
            onClick={() =>
              setFilters({
                category: 'all',
                color: '',
                size: '',
                inStockOnly: false,
              })
            }
            className="px-8 py-3 rounded-full bg-[var(--wg-accent-sage)] text-white text-sm font-medium hover:bg-[var(--wg-accent-sage-hover)] transition-all"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* Filter Drawer */}
      <FacetedFilterDrawer
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        filters={filters}
        onFilterChange={setFilters}
        totalCount={filteredProducts.length}
      />
    </div>
  );
}
