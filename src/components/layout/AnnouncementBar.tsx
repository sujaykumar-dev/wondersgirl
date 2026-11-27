import React from 'react';
import { Sparkles, Leaf } from 'lucide-react';

export function AnnouncementBar() {
  return (
    <div className="w-full bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] text-xs tracking-wide py-2 px-4 border-b border-[var(--wg-border-subtle)] transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="hidden md:flex items-center gap-2">
          <Leaf className="w-3.5 h-3.5 text-[var(--wg-accent-sage)]" />
          <span>GOTS Certified Organic Peace Silk & Conscious Alpaca</span>
        </div>
        <div className="flex-1 text-center md:flex-initial font-medium text-[var(--wg-text-primary)]">
          <span>Complimentary Carbon-Neutral Delivery over </span>
          <span className="font-semibold text-[var(--wg-accent-clay)]">$500</span>
          <span className="hidden sm:inline"> · Autumn Sanctuary Capsule</span>
        </div>
        <div className="hidden lg:flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 text-[var(--wg-text-muted)]">
            <Sparkles className="w-3 h-3 text-[var(--wg-accent-ochre)]" />
            Terroir Transparency: Provence & Highlands
          </span>
        </div>
      </div>
    </div>
  );
}
