'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Truck, ArrowRight, Lock } from 'lucide-react';
import { useCartStore } from '../../lib/cartStore';

export function CartFooter() {
  const { getSubtotal, getItemCount, closeCart } = useCartStore();

  const subtotalCents = getSubtotal();
  const itemCount = getItemCount();
  const formattedSubtotal = `$${(subtotalCents / 100).toFixed(2)}`;
  const installmentAmount = (subtotalCents / 4 / 100).toFixed(2);

  return (
    <div className="p-4 sm:p-5 bg-sand-50/90 dark:bg-stone-900/90 border-t border-stone-200/80 dark:border-stone-800 space-y-3.5 shrink-0">
      {/* Subtotal Row */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100">
          Estimated Subtotal
        </span>
        <span className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
          {formattedSubtotal}
        </span>
      </div>

      {/* Taxes note & Klarna breakdown */}
      <div className="space-y-1 text-xs text-stone-500 dark:text-stone-400">
        <p>Taxes and duties calculated during final atelier checkout.</p>
        {subtotalCents > 0 && (
          <div className="flex flex-wrap items-center gap-1 text-[11px] text-stone-600 dark:text-stone-400">
            <span>Or 4 payments of</span>
            <strong className="text-stone-900 dark:text-stone-100 font-semibold">
              ${installmentAmount}
            </strong>
            <span>with</span>
            <span className="px-1.5 py-0.5 rounded bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 font-bold text-[9px] uppercase">
              Klarna
            </span>
            <span>or</span>
            <span className="px-1.5 py-0.5 rounded bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-bold text-[9px] uppercase">
              Afterpay
            </span>
          </div>
        )}
      </div>

      {/* Direct Checkout Launch Button (CART-05) */}
      <Link
        href="/checkout"
        onClick={closeCart}
        className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-semibold text-sm tracking-wider uppercase bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-sage dark:hover:bg-sage-light dark:hover:text-stone-900 transition-all duration-200 shadow-md group focus:outline-none"
      >
        <Lock className="w-4 h-4 text-stone-400 dark:text-stone-600 group-hover:text-current transition-colors" />
        <span>Proceed to Sanctuary Checkout · {formattedSubtotal}</span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </Link>

      {/* Trust Mini-Strip */}
      <div className="flex items-center justify-center gap-4 text-[11px] text-stone-500 dark:text-stone-400 pt-1">
        <span className="inline-flex items-center gap-1">
          <Truck className="w-3.5 h-3.5 text-sage" /> Carbon-Neutral
        </span>
        <span>·</span>
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-sage" /> 30-Day Returns
        </span>
      </div>
    </div>
  );
}
