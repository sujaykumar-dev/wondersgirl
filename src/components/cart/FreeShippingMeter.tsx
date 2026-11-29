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
    <div className="p-3.5 rounded-2xl bg-sand-100/90 dark:bg-stone-900/90 border border-stone-200/80 dark:border-stone-800 transition-all">
      {/* Header Message */}
      <div className="flex items-center gap-2 mb-2">
        {isUnlocked ? (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-sage dark:text-sage-light">
            <CheckCircle2 className="w-4 h-4 text-sage" />
            <span>Free Delivery Unlocked on this order!</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-stone-700 dark:text-stone-300">
            <Truck className="w-4 h-4 text-sage" />
            <span>
              Add <strong className="text-sage dark:text-sage-light font-semibold">{remainingFormatted}</strong> more for Free Delivery
            </span>
          </div>
        )}
      </div>

      {/* Progress Bar Track */}
      <div className="relative w-full h-2 rounded-full bg-stone-200/80 dark:border-stone-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            isUnlocked
              ? 'bg-gradient-to-r from-sage to-emerald-500'
              : 'bg-sage dark:bg-sage-light'
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 mt-1.5">
        <span>Fast Delivery Across India</span>
        <span className="font-medium text-stone-700 dark:text-stone-300">
          {progressPercent}% towards Free Shipping (₹999)
        </span>
      </div>
    </div>
  );
}
