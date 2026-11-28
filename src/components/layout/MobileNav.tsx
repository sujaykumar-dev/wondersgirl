'use client';

import React from 'react';
import Link from 'next/link';
import { X, Search, Heart, ShoppingBag, Leaf, Compass, ArrowRight } from 'lucide-react';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  cartCount: number;
  wishlistCount: number;
}

export function MobileNav({ isOpen, onClose, cartCount, wishlistCount }: MobileNavProps) {
  if (!isOpen) return null;

  const navLinks = [
    { label: 'Harvest Capsule 2026', href: '/collections/harvest', badge: 'New' },
    { label: 'Organic Peace Silk', href: '/collections/silk' },
    { label: 'Regenerative Knitwear', href: '/collections/knitwear' },
    { label: 'Botanical Apothecary', href: '/collections/apothecary' },
    { label: 'Ambition & Growth', href: '/collections/growth' },
    { label: 'Interactive Lookbook', href: '/lookbook', badge: 'Hotspots' },
    { label: 'Terroir & Sourcing Story', href: '/story' },
  ];

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-full max-w-xs bg-[var(--wg-bg-page)] border-r border-[var(--wg-border-subtle)] p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-6 border-b border-[var(--wg-border-subtle)]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--wg-accent-sage)]" />
              <span className="font-serif text-lg tracking-wide text-[var(--wg-text-primary)] font-medium">
                Wonders Girl
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-[var(--wg-text-secondary)] hover:bg-[var(--wg-bg-subtle)]"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="mt-6 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className="flex items-center justify-between py-2 text-base font-medium text-[var(--wg-text-primary)] hover:text-[var(--wg-accent-sage)] transition-colors"
              >
                <span>{link.label}</span>
                {link.badge ? (
                  <span className="text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-full bg-[var(--wg-accent-sage)] text-white">
                    {link.badge}
                  </span>
                ) : (
                  <ArrowRight className="w-4 h-4 text-[var(--wg-text-muted)]" />
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom Drawer Actions */}
        <div className="pt-6 border-t border-[var(--wg-border-subtle)] space-y-4">
          <div className="flex items-center justify-around py-2 bg-[var(--wg-bg-surface)] rounded-2xl border border-[var(--wg-border-subtle)]">
            <Link
              href="/wishlist"
              onClick={onClose}
              className="flex items-center gap-2 text-xs font-medium text-[var(--wg-text-secondary)]"
            >
              <Heart className="w-4 h-4 text-[var(--wg-accent-clay)]" />
              <span>Wishlist ({wishlistCount})</span>
            </Link>
            <div className="w-px h-4 bg-[var(--wg-border-subtle)]" />
            <Link
              href="/account"
              onClick={onClose}
              className="flex items-center gap-2 text-xs font-medium text-[var(--wg-text-secondary)]"
            >
              <Compass className="w-4 h-4 text-[var(--wg-accent-sage)]" />
              <span>Sanctuary Circle</span>
            </Link>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] text-xs flex items-start gap-3">
            <Leaf className="w-4 h-4 text-[var(--wg-accent-sage)] shrink-0 mt-0.5" />
            <p>100% GOTS certified organic textiles with radical origin transparency.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
