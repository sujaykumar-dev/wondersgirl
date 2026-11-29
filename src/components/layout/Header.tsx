'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ShoppingBag, Heart, Menu, User } from 'lucide-react';
import { ThemeToggle } from '../theme/ThemeToggle';
import { MobileNav } from './MobileNav';
import { SearchModal } from './SearchModal';
import { useWishlistStore } from '@/lib/wishlistStore';
import { useCartStore } from '@/lib/cartStore';

export function Header() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const wishlistItems = useWishlistStore((state) => state.items);
  const { getItemCount, openCart } = useCartStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const wishlistCount = mounted ? wishlistItems.length : 0;
  const cartCount = mounted ? getItemCount() : 0;

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[var(--wg-bg-page)]/90 backdrop-blur-md border-b border-[var(--wg-border-subtle)] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Mobile Menu Trigger & Search */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="p-2 -ml-2 rounded-full text-[var(--wg-text-primary)] hover:bg-[var(--wg-bg-subtle)]"
              aria-label="Open mobile menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="p-2 rounded-full text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)] hover:bg-[var(--wg-bg-subtle)]"
              aria-label="Search collection"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>

          {/* Desktop Nav Links - Left */}
          <nav className="hidden lg:flex items-center gap-7">
            <Link
              href="/collections/capsules"
              className="text-sm font-medium tracking-wide text-[var(--wg-text-primary)] hover:text-[var(--wg-accent-sage)] transition-colors"
            >
              New Arrivals
            </Link>
            <Link
              href="/collections/silk"
              className="text-sm font-medium tracking-wide text-[var(--wg-text-primary)] hover:text-[var(--wg-accent-sage)] transition-colors"
            >
              Pure Silk
            </Link>
            <Link
              href="/collections/knitwear"
              className="text-sm font-medium tracking-wide text-[var(--wg-text-primary)] hover:text-[var(--wg-accent-sage)] transition-colors"
            >
              Sweaters
            </Link>
            <Link
              href="/collections/home"
              className="text-sm font-medium tracking-wide text-[var(--wg-text-primary)] hover:text-[var(--wg-accent-sage)] transition-colors"
            >
              Home & Living
            </Link>
          </nav>

          {/* Brand Logo & Emblem - Center */}
          <Link href="/" className="flex items-center gap-2 group text-center">
            <div className="flex flex-col items-center">
              <span className="font-serif text-2xl sm:text-3xl tracking-widest uppercase font-normal text-[var(--wg-text-primary)] transition-colors">
                Wonders Girl
              </span>
              <span className="text-[9px] tracking-[0.25em] uppercase text-[var(--wg-text-muted)] -mt-1 font-sans">
                Pure & Natural Fashion
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links - Right & Action Icons */}
          <div className="flex items-center gap-4 sm:gap-6">
            <nav className="hidden lg:flex items-center gap-7 mr-2">
              <Link
                href="/collections/apothecary"
                className="text-sm font-medium tracking-wide text-[var(--wg-text-primary)] hover:text-[var(--wg-accent-sage)] transition-colors"
              >
                Beauty & Skincare
              </Link>
              <Link
                href="/lookbook"
                className="text-sm font-medium tracking-wide text-[var(--wg-text-primary)] hover:text-[var(--wg-accent-sage)] transition-colors"
              >
                Lookbook
              </Link>
              <Link
                href="/story"
                className="text-sm font-medium tracking-wide text-[var(--wg-text-primary)] hover:text-[var(--wg-accent-sage)] transition-colors"
              >
                Our Story
              </Link>
            </nav>

            {/* Desktop Search Button */}
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="hidden sm:inline-flex p-2 rounded-full text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)] hover:bg-[var(--wg-bg-subtle)] transition-colors"
              aria-label="Search collection"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Link with Badge */}
            <Link
              href="/wishlist"
              className="relative p-2 rounded-full text-[var(--wg-text-secondary)] hover:text-[var(--wg-accent-clay)] hover:bg-[var(--wg-bg-subtle)] transition-colors"
              aria-label="View wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[var(--wg-accent-clay)] text-white text-[10px] font-semibold flex items-center justify-center rounded-full leading-none">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Drawer Trigger with Badge */}
            <button
              type="button"
              onClick={openCart}
              className="relative p-2 rounded-full text-[var(--wg-text-primary)] hover:bg-[var(--wg-bg-subtle)] transition-colors"
              aria-label="View shopping cart"
            >
              <ShoppingBag className="w-5 h-5 text-[var(--wg-accent-sage)]" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[var(--wg-accent-sage)] text-white text-[10px] font-semibold flex items-center justify-center rounded-full leading-none">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Account Link */}
            <Link
              href="/account"
              className="p-2 rounded-full text-[var(--wg-text-secondary)] hover:text-[var(--wg-accent-sage)] hover:bg-[var(--wg-bg-subtle)] transition-colors"
              aria-label="My Account"
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Theme Toggle (Light/Dark) */}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <MobileNav
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
      />

      {/* Global Interactive Search Modal */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />
    </>
  );
}
