'use client';

import React from 'react';
import { Grid2X2, Grid3X3, LayoutGrid } from 'lucide-react';

export type GridDensity = 2 | 3 | 4;

interface DensitySwitcherProps {
  density: GridDensity;
  onChange: (density: GridDensity) => void;
  className?: string;
}

export function DensitySwitcher({ density, onChange, className = '' }: DensitySwitcherProps) {
  return (
    <div
      className={`inline-flex items-center p-1 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] gap-1 ${className}`}
      role="group"
      aria-label="Grid density switcher"
    >
      <button
        type="button"
        onClick={() => onChange(2)}
        className={`p-1.5 rounded-xl transition-all text-xs flex items-center gap-1 font-medium ${
          density === 2
            ? 'bg-[var(--wg-bg-surface)] text-[var(--wg-accent-sage)] shadow-xs'
            : 'text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)]'
        }`}
        title="2 Columns (Editorial View)"
        aria-pressed={density === 2}
      >
        <Grid2X2 className="w-4 h-4" />
        <span className="hidden sm:inline text-[11px]">Editorial</span>
      </button>

      <button
        type="button"
        onClick={() => onChange(3)}
        className={`p-1.5 rounded-xl transition-all text-xs flex items-center gap-1 font-medium ${
          density === 3
            ? 'bg-[var(--wg-bg-surface)] text-[var(--wg-accent-sage)] shadow-xs'
            : 'text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)]'
        }`}
        title="3 Columns (Standard View)"
        aria-pressed={density === 3}
      >
        <Grid3X3 className="w-4 h-4" />
        <span className="hidden sm:inline text-[11px]">Standard</span>
      </button>

      <button
        type="button"
        onClick={() => onChange(4)}
        className={`hidden md:flex p-1.5 rounded-xl transition-all text-xs items-center gap-1 font-medium ${
          density === 4
            ? 'bg-[var(--wg-bg-surface)] text-[var(--wg-accent-sage)] shadow-xs'
            : 'text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)]'
        }`}
        title="4 Columns (Dense View)"
        aria-pressed={density === 4}
      >
        <LayoutGrid className="w-4 h-4" />
        <span className="hidden sm:inline text-[11px]">Compact</span>
      </button>
    </div>
  );
}
