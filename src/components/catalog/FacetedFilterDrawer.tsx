'use client';

import React from 'react';
import { X, SlidersHorizontal, Check, RefreshCw } from 'lucide-react';

export interface FilterState {
  category: string;
  color: string;
  size: string;
  inStockOnly: boolean;
}

interface FacetedFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  totalCount: number;
}

export function FacetedFilterDrawer({
  isOpen,
  onClose,
  filters,
  onFilterChange,
  totalCount,
}: FacetedFilterDrawerProps) {
  const categories = [
    { label: 'All Collections', value: 'all' },
    { label: 'Dresses & Pure Silk', value: 'silk' },
    { label: 'Sweaters & Cardigans', value: 'knitwear' },
    { label: 'Beauty & Skincare', value: 'apothecary' },
    { label: 'Home & Living', value: 'home' },
    { label: 'Stationery & Planners', value: 'growth' },
    { label: 'Trending Collections', value: 'capsules' },
  ];

  const colorSwatches = [
    { label: 'Wild Sage', hex: '#4E604A' },
    { label: 'Raw Sand', hex: '#E8E1D5' },
    { label: 'Warm Clay', hex: '#A6634E' },
    { label: 'Forest Noir', hex: '#121613' },
    { label: 'Golden Amber', hex: '#C6923C' },
  ];

  const sizes = ['XS', 'S', 'M', 'L', 'XL', '100ml', '50ml', '120ml', 'One Size'];

  const handleCategoryClick = (cat: string) => {
    onFilterChange({ ...filters, category: cat });
  };

  const handleColorClick = (colorLabel: string) => {
    onFilterChange({
      ...filters,
      color: filters.color === colorLabel ? '' : colorLabel,
    });
  };

  const handleSizeClick = (size: string) => {
    onFilterChange({
      ...filters,
      size: filters.size === size ? '' : size,
    });
  };

  const handleReset = () => {
    onFilterChange({
      category: 'all',
      color: '',
      size: '',
      inStockOnly: false,
    });
  };

  const activeFiltersCount =
    (filters.category !== 'all' ? 1 : 0) +
    (filters.color ? 1 : 0) +
    (filters.size ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[var(--wg-bg-page)] border-l border-[var(--wg-border-subtle)] shadow-2xl flex flex-col justify-between p-6 sm:p-8 overflow-y-auto">
          {/* Header */}
          <div>
            <div className="flex items-center justify-between pb-6 border-b border-[var(--wg-border-subtle)]">
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="w-5 h-5 text-[var(--wg-accent-sage)]" />
                <h3 className="font-serif text-2xl font-normal text-[var(--wg-text-primary)]">
                  Faceted Filters
                </h3>
                {activeFiltersCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-[var(--wg-accent-clay)] text-white text-[11px] font-bold flex items-center justify-center">
                    {activeFiltersCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full text-[var(--wg-text-secondary)] hover:bg-[var(--wg-bg-subtle)]"
                aria-label="Close filters drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Sections */}
            <div className="py-6 space-y-8">
              {/* Category Filter */}
              <div>
                <h4 className="text-xs uppercase tracking-widest font-bold text-[var(--wg-text-muted)] mb-3">
                  Collection Category
                </h4>
                <div className="space-y-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => handleCategoryClick(cat.value)}
                      className={`w-full text-left px-3.5 py-2 rounded-xl text-sm transition-all flex items-center justify-between ${
                        filters.category === cat.value
                          ? 'bg-[var(--wg-accent-sage)] text-white font-medium'
                          : 'text-[var(--wg-text-primary)] hover:bg-[var(--wg-bg-subtle)]'
                      }`}
                    >
                      <span>{cat.label}</span>
                      {filters.category === cat.value && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Family Swatches */}
              <div>
                <h4 className="text-xs uppercase tracking-widest font-bold text-[var(--wg-text-muted)] mb-3">
                  Botanical Color Palette
                </h4>
                <div className="flex flex-wrap gap-2.5">
                  {colorSwatches.map((color) => {
                    const isSelected = filters.color === color.label;
                    return (
                      <button
                        key={color.label}
                        type="button"
                        onClick={() => handleColorClick(color.label)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs transition-all border ${
                          isSelected
                            ? 'bg-[var(--wg-bg-surface)] border-[var(--wg-accent-sage)] ring-2 ring-[var(--wg-accent-sage)] font-semibold'
                            : 'bg-[var(--wg-bg-surface)] border-[var(--wg-border-subtle)] text-[var(--wg-text-secondary)] hover:border-[var(--wg-text-primary)]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-xs"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span>{color.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sizes Filter */}
              <div>
                <h4 className="text-xs uppercase tracking-widest font-bold text-[var(--wg-text-muted)] mb-3">
                  Available Sizing
                </h4>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => {
                    const isSelected = filters.size === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => handleSizeClick(size)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                          isSelected
                            ? 'bg-[var(--wg-accent-sage)] text-white border-[var(--wg-accent-sage)]'
                            : 'bg-[var(--wg-bg-surface)] border-[var(--wg-border-subtle)] text-[var(--wg-text-primary)] hover:bg-[var(--wg-bg-subtle)]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* In-Stock Only Toggle */}
              <div className="pt-2">
                <label className="flex items-center justify-between p-4 rounded-2xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] cursor-pointer">
                  <span className="text-sm font-medium text-[var(--wg-text-primary)]">
                    In-Stock Only
                  </span>
                  <input
                    type="checkbox"
                    checked={filters.inStockOnly}
                    onChange={(e) =>
                      onFilterChange({ ...filters, inStockOnly: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-[var(--wg-accent-sage)] focus:ring-[var(--wg-accent-sage)]"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Footer Drawer Action Bar */}
          <div className="pt-6 border-t border-[var(--wg-border-subtle)] flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="flex-1 py-3 px-4 rounded-full border border-[var(--wg-border-subtle)] bg-[var(--wg-bg-surface)] text-[var(--wg-text-secondary)] text-sm font-medium hover:bg-[var(--wg-bg-subtle)] transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-2 py-3 px-6 rounded-full bg-[var(--wg-accent-sage)] text-white text-sm font-medium hover:bg-[var(--wg-accent-sage-hover)] transition-colors shadow-sm"
            >
              Show {totalCount} Creations
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
