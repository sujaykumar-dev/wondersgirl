'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Truck, ArrowRight, Lock } from 'lucide-react';
import { useCartStore } from '../../lib/cartStore';
import { formatINR } from '../../lib/formatters';

export function CartFooter() {
  const { getSubtotal, closeCart } = useCartStore();

  const subtotalCents = getSubtotal();
  const formattedSubtotal = formatINR(subtotalCents);

  return (
    <div className="p-4 sm:p-5 bg-white dark:bg-[#161a17] border-t border-stone-200 dark:border-stone-800 space-y-3.5 shrink-0 shadow-lg">
      {/* Subtotal Row */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 font-sans">
          Estimated Subtotal
        </span>
        <span className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-50 font-mono">
          {formattedSubtotal}
        </span>
      </div>

      {/* Taxes note & Payment breakdown */}
      <div className="space-y-1 text-xs text-stone-600 dark:text-stone-400">
        <p>Inclusive of all applicable taxes. Free delivery on orders above ₹999.</p>
        <p className="text-[11px] text-stone-700 dark:text-stone-300 font-medium">
          Pay via UPI (GPay/PhonePe), Credit/Debit Cards, NetBanking or Cash on Delivery.
        </p>
      </div>

      {/* Direct Checkout Launch Button */}
      <Link
        href="/checkout"
        onClick={closeCart}
        className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-semibold text-xs sm:text-sm tracking-wider uppercase bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-stone-200 text-stone-50 dark:text-stone-900 transition-all duration-200 shadow-md group focus:outline-none"
      >
        <Lock className="w-4 h-4 text-stone-400 dark:text-stone-600 group-hover:text-current transition-colors" />
        <span>Proceed to Checkout · {formattedSubtotal}</span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </Link>

      {/* Trust Mini-Strip */}
      <div className="flex items-center justify-center gap-4 text-xs text-stone-600 dark:text-stone-400 pt-1 font-medium">
        <span className="inline-flex items-center gap-1.5">
          <Truck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> Free Delivery &gt; ₹999
        </span>
        <span>·</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> 7-Day Easy Returns
        </span>
      </div>
    </div>
  );
}
