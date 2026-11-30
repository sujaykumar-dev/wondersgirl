'use client';

import React from 'react';
import { Truck, CheckCircle2 } from 'lucide-react';
import { formatINR, FREE_SHIPPING_THRESHOLD_PAISE } from '@/lib/formatters';

interface FreeShippingMeterProps {
  subtotalCents: number;
}

export function FreeShippingMeter({ subtotalCents }: FreeShippingMeterProps) {
  const isUnlocked = subtotalCents >= FREE_SHIPPING_THRESHOLD_PAISE;
  const remainingCents = Math.max(0, FREE_SHIPPING_THRESHOLD_PAISE - subtotalCents);
  const remainingFormatted = formatINR(remainingCents);
  const progressPercent = Math.min(
    100,
    Math.round((subtotalCents / FREE_SHIPPING_THRESHOLD_PAISE) * 100)
  );

  return (
    <div className="p-4 rounded-2xl bg-white dark:bg-[#1d231e] border border-stone-200 dark:border-stone-800 shadow-xs transition-all">
      {/* Header Message */}
      <div className="flex items-center gap-2 mb-2.5">
        {isUnlocked ? (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Free Delivery Unlocked on this order!</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs font-medium text-stone-800 dark:text-stone-200">
            <Truck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>
              Add <strong className="text-stone-900 dark:text-stone-50 font-bold">{remainingFormatted}</strong> more for Free Delivery
            </span>
          </div>
        )}
      </div>

      {/* Progress Bar Track */}
      <div className="relative w-full h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            isUnlocked
              ? 'bg-gradient-to-r from-emerald-600 to-teal-500'
              : 'bg-emerald-700 dark:bg-emerald-500'
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between text-[11px] text-stone-600 dark:text-stone-400 mt-2 font-sans">
        <span className="font-medium text-stone-600 dark:text-stone-400">Fast Delivery Across India</span>
        <span className="font-semibold text-stone-800 dark:text-stone-200 font-mono">
          {progressPercent}% towards Free Shipping (₹999)
        </span>
      </div>
    </div>
  );
}
