'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { X, ShoppingBag, ArrowRight } from 'lucide-react';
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
        className={`fixed inset-y-0 right-0 z-50 w-full sm:max-w-md bg-[#FAF7F2] dark:bg-[#161a17] text-stone-900 dark:text-stone-100 border-l border-stone-300 dark:border-stone-800 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-stone-200 dark:border-stone-800 bg-[#FAF7F2] dark:bg-[#161a17] shrink-0">
          <div className="flex items-center gap-2.5">
            <h3 className="font-serif text-xl sm:text-2xl text-stone-900 dark:text-stone-50 font-normal">
              Shopping Cart
            </h3>
            {itemCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-2 rounded-full text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Meter */}
        <div className="p-4 sm:p-5 pb-0 shrink-0">
          <FreeShippingMeter subtotalCents={subtotalCents} />
        </div>

        {/* Drawer Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-2 scrollbar-none space-y-4">
          {items.length === 0 ? (
            /* Empty State */
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-stone-200/80 dark:bg-stone-900 border border-stone-300 dark:border-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-300">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-serif text-xl text-stone-900 dark:text-stone-100 font-normal">
                  Your cart is empty
                </h4>
                <p className="text-xs text-stone-600 dark:text-stone-400 max-w-xs mx-auto leading-relaxed">
                  Explore our pure silk dresses, soft knitwear, and natural skincare essentials.
                </p>
              </div>
              <Link
                href="/collections/all"
                onClick={closeCart}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold tracking-wider uppercase bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-stone-200 text-stone-50 dark:text-stone-900 shadow-md transition-all cursor-pointer"
              >
                <span>Start Shopping</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            /* Line Items List */
            <div className="divide-y divide-stone-200 dark:divide-stone-800">
              {items.map((item) => (
                <CartLineItem key={item.id} item={item} />
              ))}
            </div>
          )}

          {/* In-Cart Upsell Carousel */}
          <CartUpsellCarousel />
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && <CartFooter />}
      </div>
    </>
  );
}
