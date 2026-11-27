'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { X, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';
import { useCartStore } from '../../lib/cartStore';
import { FreeShippingMeter } from './FreeShippingMeter';
import { CartLineItem } from './CartLineItem';
import { CartUpsellCarousel } from './CartUpsellCarousel';
import { CartFooter } from './CartFooter';

export function CartDrawer() {
  const [mounted, setMounted] = React.useState(false);
  const { items, isOpen, closeCart, getSubtotal, getItemCount } = useCartStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const subtotalCents = mounted ? getSubtotal() : 0;
  const itemCount = mounted ? getItemCount() : 0;

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, closeCart]);

  return (
    <>
      {/* Animated Backdrop Blur */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in"
          onClick={closeCart}
          aria-hidden="true"
        />
      )}

      {/* Slide-Over Drawer Container */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full sm:max-w-md bg-sand dark:bg-obsidian border-l border-stone-200/80 dark:border-stone-800 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Sanctuary shopping bag"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-stone-200/80 dark:border-stone-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <h3 className="font-serif text-xl sm:text-2xl text-stone-900 dark:text-stone-50 font-normal">
              Sanctuary Bag
            </h3>
            {itemCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-sage/15 text-sage dark:text-sage-light border border-sage/20">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-2 rounded-full text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-sand-100 dark:hover:bg-stone-900 transition-colors"
            aria-label="Close sanctuary bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Meter (CART-02) */}
        <div className="p-4 sm:p-5 pb-0 shrink-0">
          <FreeShippingMeter subtotalCents={subtotalCents} />
        </div>

        {/* Drawer Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-2 scrollbar-none space-y-4">
          {items.length === 0 ? (
            /* Empty State */
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-sand-100 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 flex items-center justify-center text-sage">
                <ShoppingBag className="w-8 h-8 opacity-60" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif text-lg text-stone-800 dark:text-stone-200">
                  Your bag is serene and empty
                </h4>
                <p className="text-xs text-stone-500 max-w-xs mx-auto">
                  Discover our Provence botanical silks, organic alpaca knitwear, and conscious apothecary.
                </p>
              </div>
              <Link
                href="/collections/harvest"
                onClick={closeCart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase bg-sage text-white shadow-sm hover:bg-sage/90 transition-colors"
              >
                <span>Explore Harvest Capsule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            /* Line Items List (CART-03) */
            <div className="divide-y divide-stone-200/60 dark:divide-stone-800/80">
              {items.map((item) => (
                <CartLineItem key={item.id} item={item} />
              ))}
            </div>
          )}

          {/* In-Cart Botanical Upsell Carousel (CART-04) */}
          <CartUpsellCarousel />
        </div>

        {/* Drawer Footer (CART-05) */}
        {items.length > 0 && <CartFooter />}
      </div>
    </>
  );
}
